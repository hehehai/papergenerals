import type { SocialLink } from "@papergenerals/common";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { ImageUpload } from "@/components/features/common/media/image-upload";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <form.Field name="image">
        {(field) => (
          <div className="flex justify-center">
            <ImageUpload
              disabled={isPending}
              fallback={form.getFieldValue("name")?.charAt(0) || "?"}
              onChange={(value) => field.handleChange(value)}
              uploadType="user"
              value={field.state.value}
              variant="avatar"
            />
          </div>
        )}
      </form.Field>

      <form.Field name="name">
        {(field) => {
          const isInvalid =
            field.state.meta.isTouched && !field.state.meta.isValid;
          return (
            <Field>
              <FieldLabel htmlFor="name">昵称</FieldLabel>
              <Input
                aria-invalid={isInvalid}
                disabled={isPending}
                id="name"
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder="输入你的昵称"
                value={field.state.value}
              />
              {isInvalid && <FieldError errors={field.state.meta.errors} />}
            </Field>
          );
        }}
      </form.Field>

      <form.Field name="bio">
        {(field) => {
          const isInvalid =
            field.state.meta.isTouched && !field.state.meta.isValid;
          return (
            <Field>
              <FieldLabel htmlFor="bio">个人简介</FieldLabel>
              <Textarea
                aria-invalid={isInvalid}
                disabled={isPending}
                id="bio"
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder="介绍一下自己吧"
                value={field.state.value}
              />
              {isInvalid && <FieldError errors={field.state.meta.errors} />}
            </Field>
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

      <Button disabled={isPending} size="sm" type="submit">
        {isPending ? "保存中…" : "保存修改"}
      </Button>
    </form>
  );
}
