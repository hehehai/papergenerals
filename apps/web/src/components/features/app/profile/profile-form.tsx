import { makeNicknameSchema, type SocialLink } from "@papergenerals/common";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { useIntlayer } from "react-intlayer";
import { toast } from "sonner";
import { z } from "zod";
import {
  DoodleButton,
  DoodleInput,
  DoodleTextarea,
  PgAvatar,
} from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { useMyAvatar } from "@/game/avatar/use-my-avatar";
import { PaperField } from "@/components/features/common/form/paper-field";
import { client, orpc } from "@/lib/orpc";
import {
  makeSocialLinkFormItemSchema,
  normalizeSocialLinks,
} from "./profile-social-links";
import { SocialLinksField } from "./social-links-field";

const makeProfileFormSchema = (m: {
  nameRequired: string;
  nameTooLong: string;
  bioTooLong: string;
  tooManyLinks: string;
  duplicatePlatform: string;
  linkRequired: string;
  linkInvalid: string;
}) =>
  z.object({
    name: makeNicknameSchema(m),
    image: z.string().nullable(),
    bio: z.string().max(500, m.bioTooLong),
    socialLinks: z
      .array(makeSocialLinkFormItemSchema(m))
      .max(4, m.tooManyLinks)
      .refine(
        (links) =>
          new Set(links.map((link) => link.platform)).size === links.length,
        m.duplicatePlatform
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
  const { profile: c } = useIntlayer("account-profile");
  const e = c.errors;
  const profileFormSchema = useMemo(
    () =>
      makeProfileFormSchema({
        nameRequired: e.nameRequired.value,
        nameTooLong: e.nameTooLong.value,
        bioTooLong: e.bioTooLong.value,
        tooManyLinks: e.tooManyLinks.value,
        duplicatePlatform: e.duplicatePlatform.value,
        linkRequired: e.linkRequired.value,
        linkInvalid: e.linkInvalid.value,
      }),
    [e]
  );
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
      toast.success(c.saved.value);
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
        // (Errors — e.g. 内容安全's name_blocked — are shown by the
        // mutation cache's toast; nothing more to do here.)
        await updateProfileMutation.mutateAsync(updates).catch(() => {});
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
            {c.avatarNote}
          </p>
          <DoodleButton
            render={<LocalizedLink to="/account/avatar" />}
            size="sm"
            tone="yellow"
          >
            {c.changeAvatar}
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
              label={c.nickname}
            >
              <DoodleInput
                aria-invalid={isInvalid}
                disabled={isPending}
                id="name"
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder={c.nicknamePlaceholder.value}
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
              hint={c.bioHint}
              htmlFor="bio"
              invalid={isInvalid}
              label={c.bio}
            >
              <DoodleTextarea
                aria-invalid={isInvalid}
                className="font-read"
                disabled={isPending}
                id="bio"
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder={c.bioPlaceholder.value}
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
        {isPending ? c.saving : c.save}
      </DoodleButton>
    </form>
  );
}
