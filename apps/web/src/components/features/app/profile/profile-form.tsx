import type { SocialLink } from "@papergenerals/common";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { Link } from "@tanstack/react-router";
import {
  DoodleButton,
  DoodleInput,
  DoodleTextarea,
  PgAvatar,
} from "@/components/doodle";
import { useMyAvatar } from "@/game/avatar/use-my-avatar";
import { PaperField } from "@/components/features/common/form/paper-field";
import { client, orpc } from "@/lib/orpc";
import {
  normalizeSocialLinks,
  socialLinkFormItemSchema,
} from "./profile-social-links";
import { SocialLinksField } from "./social-links-field";

const profileFormSchema = z.object({
  name: z.string().min(1, "请填写昵称"),
  image: z.string().nullable(),
  bio: z.string().max(500, "个人简介不能超过 500 个字符"),
  socialLinks: z
    .array(socialLinkFormItemSchema)
    .max(4, "最多添加 4 个社交链接")
    .refine(
      (links) =>
        new Set(links.map((link) => link.platform)).size === links.length,
      "每个平台只能添加一个链接"
    ),
});

interface ProfileFormProps {
  profile: {
    name?: string;
    image?: string | null;
    bio?: string | null;
    socialLinks?: SocialLink[];
  };
}

export function ProfileForm({ profile }: ProfileFormProps) {
  const queryClient = useQueryClient();
  const { avatar } = useMyAvatar();
  const normalizedProfileSocialLinks = normalizeSocialLinks(
    profile.socialLinks ?? []
  );

  const updateProfileMutation = useMutation({
    mutationFn: (data: {
      name?: string;
      image?: string | null;
      bio?: string;
      socialLinks?: SocialLink[];
    }) => client.app.user.updateProfile(data),
    onSuccess: () => {
      toast.success("个人资料已更新");
      queryClient.invalidateQueries({
        queryKey: orpc.app.user.getProfile.key(),
      });
    },
  });

  const form = useForm({
    defaultValues: {
      name: profile.name || "",
      image: profile.image ?? null,
      bio: profile.bio ?? "",
      socialLinks: normalizedProfileSocialLinks,
    },
    validators: {
      onSubmit: profileFormSchema,
    },
    onSubmit: async ({ value }) => {
      const nextSocialLinks = normalizeSocialLinks(value.socialLinks);
      const currentSocialLinks = normalizedProfileSocialLinks;

      const updates: {
        name?: string;
        image?: string | null;
        bio?: string;
        socialLinks?: SocialLink[];
      } = {};

      if (value.name !== profile.name) updates.name = value.name;
      if (value.image !== profile.image) updates.image = value.image;

      const nextBio = value.bio.trim();
      const currentBio = profile.bio ?? "";
      if (nextBio !== currentBio) updates.bio = nextBio;

      if (
        JSON.stringify(nextSocialLinks) !== JSON.stringify(currentSocialLinks)
      ) {
        updates.socialLinks = nextSocialLinks as SocialLink[];
      }

      if (Object.keys(updates).length > 0) {
        await updateProfileMutation.mutateAsync(updates);
      }
    },
  });

  const isPending = updateProfileMutation.isPending;

  return (
    <form
      className="max-w-xl space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      {/* 手绘组合头像 (photos are not shown on user pages) */}
      <div className="flex items-center justify-center gap-4 sm:justify-start">
        <PgAvatar config={avatar} size={88} />
        <div className="space-y-1.5">
          <p className="font-hand text-xl text-pencil leading-snug">
            对手看到的手绘头像
          </p>
          <DoodleButton
            render={<Link to="/account/avatar" />}
            size="sm"
            tone="yellow"
          >
            换头像
          </DoodleButton>
        </div>
      </div>

      <form.Field name="name">
        {(field) => {
          const isInvalid =
            field.state.meta.isTouched && !field.state.meta.isValid;
          return (
            <PaperField
              errors={field.state.meta.errors}
              htmlFor="name"
              invalid={isInvalid}
              label="昵称"
            >
              <DoodleInput
                aria-invalid={isInvalid}
                disabled={isPending}
                id="name"
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder="输入你的昵称"
                value={field.state.value}
              />
            </PaperField>
          );
        }}
      </form.Field>

      <form.Field name="bio">
        {(field) => {
          const isInvalid =
            field.state.meta.isTouched && !field.state.meta.isValid;
          return (
            <PaperField
              errors={field.state.meta.errors}
              hint="最多 500 字"
              htmlFor="bio"
              invalid={isInvalid}
              label="个人简介"
            >
              <DoodleTextarea
                aria-invalid={isInvalid}
                className="font-read"
                disabled={isPending}
                id="bio"
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder="介绍一下自己吧"
                rows={3}
                value={field.state.value}
              />
            </PaperField>
          );
        }}
      </form.Field>

      <div className="grid gap-3">
        <form.Field name="socialLinks">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <SocialLinksField
                errors={
                  field.state.meta.errors as Array<
                    { message?: string } | undefined
                  >
                }
                isInvalid={isInvalid}
                isPending={isPending}
                onBlur={field.handleBlur}
                onChange={field.handleChange}
                value={field.state.value ?? []}
              />
            );
          }}
        </form.Field>
      </div>

      <DoodleButton loading={isPending} tone="green" type="submit">
        {isPending ? "保存中…" : "保存修改"}
      </DoodleButton>
    </form>
  );
}
