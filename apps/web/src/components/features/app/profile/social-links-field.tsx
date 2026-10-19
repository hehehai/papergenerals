import { useIntlayer } from "react-intlayer";
import { DoodleButton, DoodleInput } from "@/components/doodle";
import {
  PaperLabel,
  PencilError,
} from "@/components/features/common/form/paper-field";
import { Field } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getNextSocialPlatform,
  getSocialPlatformLabel,
  getSocialPlatformPlaceholder,
  SOCIAL_PLATFORM_OPTIONS,
  type SocialLinkFormItem,
  type SocialPlatform,
} from "./profile-social-links";

interface SocialLinksFieldProps {
  value: SocialLinkFormItem[];
  onChange: (next: SocialLinkFormItem[]) => void;
  onBlur: () => void;
  isInvalid: boolean;
  isPending: boolean;
  errors: Array<{ message?: string } | undefined>;
}

export function SocialLinksField({
  value,
  onChange,
  onBlur,
  isInvalid,
  isPending,
  errors,
}: SocialLinksFieldProps) {
  const { social } = useIntlayer("account-profile");
  const platformName = (platform: SocialPlatform) =>
    platform === "website"
      ? social.website.value
      : getSocialPlatformLabel(platform);
  const socialLinks = value ?? [];
  const canAddMore = socialLinks.length < 4;

  return (
    <Field className="gap-1.5" data-invalid={isInvalid}>
      <PaperLabel>{social.label}</PaperLabel>
      <div className="space-y-2.5">
        {socialLinks.map((item, index) => {
          const usedPlatforms = new Set(
            socialLinks
              .filter((_, i) => i !== index)
              .map((link) => link.platform)
          );

          return (
            <div
              className="flex flex-wrap items-center gap-2 sm:flex-nowrap"
              key={`${item.platform}-${index}`}
            >
              <Select
                disabled={isPending}
                onValueChange={(selectedPlatform) => {
                  const next = [...socialLinks];
                  next[index] = {
                    ...next[index],
                    platform: selectedPlatform as SocialPlatform,
                  };
                  onChange(next);
                }}
                value={item.platform}
              >
                <SelectTrigger
                  aria-label={social.platform.value}
                  className="h-12 w-36 border-2 border-ink/50 bg-paper-white font-cute text-base"
                  style={{ borderRadius: "var(--dd-wobble)" }}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  {SOCIAL_PLATFORM_OPTIONS.map((option) => (
                    <SelectItem
                      disabled={
                        option.value !== item.platform &&
                        usedPlatforms.has(option.value)
                      }
                      key={option.value}
                      value={option.value}
                    >
                      {platformName(option.value)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <DoodleInput
                aria-invalid={isInvalid}
                aria-label={
                  social.linkOf({ platform: platformName(item.platform) }).value
                }
                frameClassName="min-w-0 flex-1 basis-48"
                disabled={isPending}
                onBlur={onBlur}
                onChange={(e) => {
                  const next = [...socialLinks];
                  next[index] = {
                    ...next[index],
                    url: e.target.value,
                  };
                  onChange(next);
                }}
                placeholder={getSocialPlatformPlaceholder(item.platform)}
                value={item.url}
              />

              <DoodleButton
                aria-label={
                  social.removeLinkOf({ platform: platformName(item.platform) })
                    .value
                }
                disabled={isPending}
                onClick={() => {
                  onChange(socialLinks.filter((_, i) => i !== index));
                }}
                size="sm"
                tone="ghost"
              >
                {social.remove}
              </DoodleButton>
            </div>
          );
        })}

        <DoodleButton
          disabled={isPending || !canAddMore}
          icon={<span className="i-hugeicons-plus-sign size-full" />}
          onClick={() => {
            onChange([
              ...socialLinks,
              { platform: getNextSocialPlatform(socialLinks), url: "" },
            ]);
          }}
          size="sm"
        >
          {social.add}
        </DoodleButton>
      </div>
      {isInvalid && <PencilError errors={errors} />}
    </Field>
  );
}
