import {
  getEnvValue,
  getRuntimeEnv,
  isDevelopment,
} from "@papergenerals/common/runtime-env";
import { createDb } from "@papergenerals/db";
import { serverTextFilter } from "@papergenerals/db/moderation";
import * as schema from "@papergenerals/db/schema/auth";
import { feedbacks } from "@papergenerals/db/schema/feedback";
import { NICKNAME_MAX, sanitizeNickname } from "@papergenerals/common";
import { randomAvatar, serializeAvatar } from "@papergenerals/game";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { eq } from "drizzle-orm";
import { getAppBaseUrl } from "./env";
import { checkChangedName, newAccountName } from "./names";
import { requestLocale } from "./locale";
import { createAuthPlugins } from "./plugins";

type AuthEnvKey =
  | "BETTER_AUTH_URL"
  | "BETTER_AUTH_SECRET"
  | "CORS_ORIGIN"
  | "GITHUB_CLIENT_ID"
  | "GITHUB_CLIENT_SECRET"
  | "GOOGLE_CLIENT_ID"
  | "GOOGLE_CLIENT_SECRET";

function getAuthEnvValue(key: AuthEnvKey): string {
  return getEnvValue(key);
}

type Auth = ReturnType<typeof createAuth>;

const authCache = new WeakMap<object, Auth>();

export function createAuth() {
  const database = createDb();

  return betterAuth({
    database: drizzleAdapter(database, {
      provider: "sqlite",
      schema,
    }),

    baseURL: getAuthEnvValue("BETTER_AUTH_URL"),
    secret: getAuthEnvValue("BETTER_AUTH_SECRET"),
    trustedOrigins: [getAuthEnvValue("CORS_ORIGIN")].filter(Boolean),

    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
    },

    emailVerification: {
      sendVerificationEmail: async ({ user, url, token }, request) => {
        const locale = requestLocale(request);
        const [name = user.email] = user.email.split("@");
        const userName = user.name || name;

        if (isDevelopment()) {
          console.info("sendVerificationEmail", {
            email: user.email,
            url,
            token,
          });
        }

        const { sendEmail } = await import("@papergenerals/email");
        const { EMAIL_TEXT, VerificationEmail } =
          await import("@papergenerals/email/templates/auth");

        await sendEmail({
          to: user.email,
          subject: EMAIL_TEXT[locale].subjects.verify,
          fromName: EMAIL_TEXT[locale].brand,
          renderData: VerificationEmail({
            name: userName,
            // `token` is a long signed string, not a code to type: link only.
            verifyUrl: url,
            baseUrl: getAppBaseUrl(),
            locale,
          }),
        });
      },
      sendOnSignUp: false,
      autoSignInAfterVerification: true,
    },

    socialProviders: {
      github: {
        clientId: getAuthEnvValue("GITHUB_CLIENT_ID"),
        clientSecret: getAuthEnvValue("GITHUB_CLIENT_SECRET"),
      },
      google: {
        clientId: getAuthEnvValue("GOOGLE_CLIENT_ID"),
        clientSecret: getAuthEnvValue("GOOGLE_CLIENT_SECRET"),
      },
    },

    user: {
      changeEmail: {
        enabled: true,
      },
      additionalFields: {
        role: {
          type: "string",
          defaultValue: "USER",
          input: false,
        },
        polarCustomerId: {
          type: "string",
          input: false,
        },
        subscriptionPlan: {
          type: "string",
          defaultValue: "FREE",
          input: false,
        },
        subscriptionStatus: {
          type: "string",
          defaultValue: "FREE",
          input: false,
        },
        subscriptionCycle: {
          type: "string",
          required: false,
          input: false,
        },
        subscriptionCurrentPeriodEnd: {
          type: "date",
          required: false,
          input: false,
        },
        subscriptionUpdatedAt: {
          type: "date",
          required: false,
          input: false,
        },
        // 手绘组合头像 (JSON, see packages/game/src/avatar.ts): random at
        // sign-up (databaseHooks below), changed via app.user.updateAvatar.
        avatar: {
          type: "string",
          required: false,
          input: false,
        },
      },
      modelName: "user",
      deleteUser: {
        enabled: true,
        beforeDelete: async (user) => {
          const reqDb = createDb();

          await reqDb
            .update(feedbacks)
            .set({ deletedAt: new Date() })
            .where(eq(feedbacks.createdById, user.id));
        },
      },
    },

    databaseHooks: {
      user: {
        create: {
          // Every new account gets a random hand-drawn avatar, and a name:
          // accounts made by an email link or code have none, so they start
          // with the part of the address before the @ (changeable later).
          // Names are cleaned and cut to NICKNAME_MAX on every path (sign-up,
          // Google / GitHub profiles, email links).
          // 内容安全 (docs/内容安全.md §4): a name typed at sign-up with a
          // listed word or contact details is refused (NAME_BLOCKED); a
          // name that came from elsewhere (Google / GitHub, the address)
          // is replaced instead — signing in must not fail over it.
          before: async (user, ctx) => {
            const filter = await serverTextFilter(createDb());
            return {
              data: {
                ...user,
                name: newAccountName(filter, user, ctx?.path),
                avatar:
                  (user as { avatar?: string | null }).avatar ??
                  serializeAvatar(randomAvatar()),
              },
            };
          },
        },
        update: {
          // Better Auth's /update-user (and app.user.updateProfile, which
          // validates first): 1–20 characters after cleaning.
          before: async (data) => {
            if (!("name" in data) || data.name === undefined) return { data };
            const name = sanitizeNickname(data.name);
            if (!name)
              throw new APIError("BAD_REQUEST", {
                code: "NAME_INVALID",
                message: `昵称要 1–${NICKNAME_MAX} 个字`,
              });
            checkChangedName(await serverTextFilter(createDb()), name);
            return { data: { ...data, name } };
          },
        },
      },
    },

    session: {
      expiresIn: 60 * 60 * 24 * 7,
      cookieCache: {
        enabled: true,
        maxAge: 60 * 5,
      },
    },

    account: {
      modelName: "account",
    },

    // Off: our own limits instead (plugins/send-limits.ts explains why).
    rateLimit: { enabled: false },

    advanced: {
      // Cloudflare puts the visitor's address here (used for Turnstile's
      // remoteip and the session list).
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip", "x-forwarded-for"] },
    },

    plugins: createAuthPlugins(),
  });
}

export function getAuth() {
  const env = getRuntimeEnv();
  const cached = authCache.get(env as object);
  if (cached) {
    return cached;
  }

  const auth = createAuth();
  authCache.set(env as object, auth);
  return auth;
}

export const auth = new Proxy({} as Auth, {
  get(_target, property, receiver) {
    return Reflect.get(getAuth(), property, receiver);
  },
});

export type { Auth };
