import {
  ensurePolarCustomerForUser,
  getPolarCustomerStateByExternalId,
} from "@papergenerals/auth/polar-customer";
import {
  getPolarPlanByProductIdMap,
  getSnapshotFromSubscriptions,
} from "@papergenerals/auth/subscription-snapshot";
import { type SocialLink, site } from "@papergenerals/common";
import { and, eq, isNull, ne } from "@papergenerals/db";
import { account, session, user } from "@papergenerals/db/schema/auth";
import { feedbacks } from "@papergenerals/db/schema/feedback";
import {
  type AvatarConfig,
  parseAvatar,
  serializeAvatar,
} from "@papergenerals/game";
import type {
  ApiDb,
  AppContext,
  ProtectedAppContext,
} from "../../lib/context-types";
import { generateId, hashPassword } from "../../lib/utils";
import { buildProfileUpdateData } from "./user-shared";
import { appError } from "../../lib/errors";
import { assertCleanName, assertCleanText } from "../../lib/moderation";

type PublicProfileOutput = {
  user: {
    id: string;
    name: string;
    image: string | null;
    bio: string | null;
    socialLinks: SocialLink[];
    createdAt: Date;
  };
};

type CurrentProfileOutput = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  /** Saved 手绘组合头像, null = none yet (use the fixed one of the id). */
  avatar: AvatarConfig | null;
  role: string | null;
  bio: string | null;
  socialLinks: SocialLink[];
  subscriptionPlan: string;
  subscriptionStatus: string;
  subscriptionCycle: string | null;
  subscriptionCurrentPeriodEnd: Date | null;
  subscriptionUpdatedAt: Date | null;
  createdAt: Date;
  hasCredential: boolean;
  subscription: {
    plan: string;
    status: string;
    cycle: string | null;
    periodEnd: Date | null;
    updatedAt: Date | null;
  };
} | null;

type SessionItem = {
  id: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date;
  expiresAt: Date;
  isCurrent: boolean;
};

type LinkedAccountItem = {
  id: string;
  providerId: string;
  accountId: string;
  createdAt: Date;
};

type UserRecord = typeof user.$inferSelect;

type BillingCustomerSummary = {
  id: string;
  email: string;
};

type BillingSubscriptionSummary = {
  plan: string;
  status: string;
  cycle: string | null;
  periodEnd: Date | null;
  updatedAt: Date;
};

type BillingSyncResult = {
  customerId: string;
  subscription: BillingSubscriptionSummary;
};

type EditableProfile = Pick<
  UserRecord,
  "id" | "name" | "email" | "image" | "bio" | "socialLinks"
>;

type MutationSuccess = { success: true };

type DeletedCountResult = { deletedCount: number };

export async function getPublicProfileService(
  context: AppContext,
  input: { id: string }
): Promise<PublicProfileOutput> {
  const { db } = context;

  const profile = await db.query.user.findFirst({
    where: eq(user.id, input.id),
    columns: {
      id: true,
      name: true,
      image: true,
      bio: true,
      socialLinks: true,
      createdAt: true,
    },
  });

  if (!profile) {
    throw appError("NOT_FOUND", "user_not_found", "找不到该用户");
  }

  return { user: profile };
}

export async function getCurrentProfileService(
  context: ProtectedAppContext
): Promise<CurrentProfileOutput> {
  const userId = context.session.user.id;
  const { db } = context;

  const profile = await db.query.user.findFirst({
    where: eq(user.id, userId),
    columns: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      image: true,
      avatar: true,
      role: true,
      bio: true,
      socialLinks: true,
      subscriptionPlan: true,
      subscriptionStatus: true,
      subscriptionCycle: true,
      subscriptionCurrentPeriodEnd: true,
      subscriptionUpdatedAt: true,
      createdAt: true,
    },
  });

  const credentialAccount = await db.query.account.findFirst({
    where: and(
      eq(account.userId, userId),
      eq(account.providerId, "credential")
    ),
    columns: { id: true },
  });

  if (!profile) {
    return null;
  }

  return {
    ...profile,
    avatar: parseAvatar(profile.avatar),
    hasCredential: !!credentialAccount,
    subscription: {
      plan: profile.subscriptionPlan,
      status: profile.subscriptionStatus,
      cycle: profile.subscriptionCycle,
      periodEnd: profile.subscriptionCurrentPeriodEnd,
      updatedAt: profile.subscriptionUpdatedAt,
    },
  };
}

/** Billing procedures refuse while paid plans are hidden (site.billingEnabled). */
const BILLING_DISABLED_MESSAGE = "付费功能暂未开放";

function assertBillingEnabled() {
  if (!site.billingEnabled) {
    throw appError("FORBIDDEN", "billing_disabled", BILLING_DISABLED_MESSAGE);
  }
}

async function getBillingUserOrThrow(db: ApiDb, userId: string) {
  const currentUser = await db.query.user.findFirst({
    where: eq(user.id, userId),
    columns: {
      id: true,
      email: true,
      name: true,
      polarCustomerId: true,
    },
  });

  if (!currentUser?.email) {
    throw appError("BAD_REQUEST", "billing_needs_email", "订阅需要先绑定邮箱");
  }

  return currentUser;
}

export async function ensureBillingCustomerService(
  context: ProtectedAppContext
): Promise<BillingCustomerSummary> {
  assertBillingEnabled();
  const userId = context.session.user.id;
  const { db } = context;
  const currentUser = await getBillingUserOrThrow(db, userId);

  const customer = await ensurePolarCustomerForUser({
    externalId: currentUser.id,
    email: currentUser.email,
    name: currentUser.name,
  });

  if (currentUser.polarCustomerId !== customer.id) {
    await db
      .update(user)
      .set({
        polarCustomerId: customer.id,
        updatedAt: new Date(),
      })
      .where(eq(user.id, userId));
  }

  return {
    id: customer.id,
    email: customer.email ?? currentUser.email,
  };
}

export async function syncBillingSnapshotService(
  context: ProtectedAppContext
): Promise<BillingSyncResult> {
  assertBillingEnabled();
  const userId = context.session.user.id;
  const { db } = context;
  const currentUser = await getBillingUserOrThrow(db, userId);

  const customer = await ensurePolarCustomerForUser({
    externalId: currentUser.id,
    email: currentUser.email,
    name: currentUser.name,
  });

  const customerState = await getPolarCustomerStateByExternalId(currentUser.id);
  const snapshot = getSnapshotFromSubscriptions(
    customerState.active_subscriptions.map((subscription) => ({
      ...subscription,
      current_period_end: subscription.current_period_end,
    })),
    getPolarPlanByProductIdMap()
  );

  const updatedAt = new Date();
  await db
    .update(user)
    .set({
      polarCustomerId: customer.id,
      subscriptionPlan: snapshot.plan,
      subscriptionStatus: snapshot.status,
      subscriptionCycle: snapshot.cycle,
      subscriptionCurrentPeriodEnd: snapshot.currentPeriodEnd,
      subscriptionUpdatedAt: updatedAt,
      updatedAt,
    })
    .where(eq(user.id, userId));

  return {
    customerId: customer.id,
    subscription: {
      plan: snapshot.plan,
      status: snapshot.status,
      cycle: snapshot.cycle,
      periodEnd: snapshot.currentPeriodEnd,
      updatedAt,
    },
  };
}

export async function updateProfileService(
  context: ProtectedAppContext,
  input: {
    name?: string;
    image?: string | null;
    bio?: string;
    socialLinks?: SocialLink[];
  }
): Promise<EditableProfile | null> {
  const userId = context.session.user.id;
  const { db } = context;

  const updateData = buildProfileUpdateData(input);
  // 内容安全: refused, not masked (docs/内容安全.md §4).
  if (updateData.name) await assertCleanName(db, updateData.name);
  if (updateData.bio) await assertCleanText(db, updateData.bio);
  if (Object.keys(updateData).length === 0) {
    return (
      (await db.query.user.findFirst({
        where: eq(user.id, userId),
        columns: {
          id: true,
          name: true,
          email: true,
          image: true,
          bio: true,
          socialLinks: true,
        },
      })) ?? null
    );
  }

  const [updated] = await db
    .update(user)
    .set(updateData)
    .where(eq(user.id, userId))
    .returning({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      bio: user.bio,
      socialLinks: user.socialLinks,
    });

  return updated ?? null;
}

/** Save the user's 手绘组合头像 (already validated by the procedure input). */
export async function updateAvatarService(
  context: ProtectedAppContext,
  input: AvatarConfig
): Promise<{ avatar: AvatarConfig }> {
  const text = serializeAvatar(input);
  const avatar = parseAvatar(text);
  if (!avatar) {
    throw appError("BAD_REQUEST", "avatar_invalid", "头像数据不对，请重试");
  }
  await context.db
    .update(user)
    .set({ avatar: text })
    .where(eq(user.id, context.session.user.id));
  return { avatar };
}

export async function getUserSessionsService(
  context: ProtectedAppContext
): Promise<SessionItem[]> {
  const userId = context.session.user.id;
  const { db } = context;

  const sessions = await db.query.session.findMany({
    where: eq(session.userId, userId),
    orderBy: (sessionTable, { desc: descOrder }) => [
      descOrder(sessionTable.createdAt),
    ],
    columns: {
      id: true,
      token: false,
      ipAddress: true,
      userAgent: true,
      createdAt: true,
      expiresAt: true,
    },
    limit: 5,
  });

  const currentSessionId = context.session.session.id;
  return sessions.map((currentSession) => ({
    ...currentSession,
    isCurrent: currentSession.id === currentSessionId,
  }));
}

export async function getLinkedAccountsService(
  context: ProtectedAppContext
): Promise<LinkedAccountItem[]> {
  const userId = context.session.user.id;
  const { db } = context;
  return db.query.account.findMany({
    where: eq(account.userId, userId),
    columns: {
      id: true,
      providerId: true,
      accountId: true,
      createdAt: true,
    },
  });
}

export async function revokeSessionService(
  context: ProtectedAppContext,
  input: { sessionId: string }
): Promise<MutationSuccess> {
  const userId = context.session.user.id;
  const currentSessionId = context.session.session.id;
  const { db } = context;

  if (input.sessionId === currentSessionId) {
    throw appError(
      "BAD_REQUEST",
      "session_current",
      "不能退出当前正在使用的设备"
    );
  }

  const result = await db
    .delete(session)
    .where(
      and(
        eq(session.id, input.sessionId),
        eq(session.userId, userId),
        ne(session.id, currentSessionId)
      )
    )
    .returning({ id: session.id });

  if (result.length === 0) {
    throw appError(
      "NOT_FOUND",
      "session_not_found",
      "该登录设备不存在或已退出"
    );
  }

  return { success: true };
}

export async function deleteAllUserFeedbackService(
  context: ProtectedAppContext
): Promise<DeletedCountResult> {
  const userId = context.session.user.id;
  const { db } = context;
  const result = await db
    .update(feedbacks)
    .set({ deletedAt: new Date() })
    .where(and(eq(feedbacks.createdById, userId), isNull(feedbacks.deletedAt)))
    .returning({ id: feedbacks.id });

  return { deletedCount: result.length };
}

export async function setPasswordService(
  context: ProtectedAppContext,
  input: { newPassword: string }
): Promise<MutationSuccess> {
  const userId = context.session.user.id;
  const { db } = context;

  const existingCredential = await db.query.account.findFirst({
    where: and(
      eq(account.userId, userId),
      eq(account.providerId, "credential")
    ),
    columns: { id: true },
  });

  if (existingCredential) {
    throw appError(
      "BAD_REQUEST",
      "password_already_set",
      "你已经设置过密码了，请使用「修改密码」"
    );
  }

  const hashedPassword = await hashPassword(input.newPassword);
  await db.insert(account).values({
    id: generateId(),
    accountId: userId,
    providerId: "credential",
    userId,
    password: hashedPassword,
  });

  return { success: true };
}
