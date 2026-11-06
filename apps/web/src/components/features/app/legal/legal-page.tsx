/**
 * /privacy and /terms: a title, the date of the last change, a lead and
 * numbered sections on one notebook card. The words come from the page's
 * dictionary (privacy-page / terms-page), server-rendered in full.
 */
import { site } from "@papergenerals/common";
import type { ReactNode } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, DoodleCard, Underline } from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { EmailText } from "@/components/shared/email-text";
import { LastUpdated } from "@/components/shared/last-updated";

export interface LegalSection {
  heading: ReactNode;
  paragraphs: ReactNode[];
  /** Show the contact links (Feedback, email, the maker's GitHub and X). */
  contact?: boolean;
  /** Link to the privacy policy (from the terms). */
  privacy?: boolean;
}

const LINK =
  "dd-focus text-crayon-blue underline decoration-dashed underline-offset-4";

export function LegalPage({
  path,
  title,
  lead,
  sections,
}: {
  path: "/privacy" | "/terms";
  title: ReactNode;
  lead: ReactNode;
  sections: LegalSection[];
}) {
  const c = useIntlayer("legal");
  return (
    <div className="relative px-4 pt-10 pb-20 sm:px-8">
      <div className="relative mx-auto max-w-3xl">
        <h1 className="font-brush text-[clamp(2.75rem,11vw,4.25rem)] leading-none">
          <Underline color="#e0572e" seed={`legal-${path}`}>
            {title}
          </Underline>
        </h1>
        <LastUpdated className="mt-4" path={path} />
        <p className="mt-6 font-read text-[1.05rem] text-ink-soft leading-loose">
          {lead}
        </p>

        <DoodleCard
          className="mt-8 px-5 py-2 sm:px-8"
          rotate={-0.3}
          seed={`legal-card-${path}`}
          tape
          tone="white"
        >
          <div className="divide-y-[1.5px] divide-dashed divide-[rgb(47_43_58/0.22)]">
            {sections.map((section, i) => (
              <section className="py-6" key={i}>
                <h2 className="font-cute text-[1.45rem] text-ink leading-snug">
                  <span className="mr-2 text-crayon-red">{i + 1}.</span>
                  {section.heading}
                </h2>
                {section.paragraphs.map((p, j) => (
                  <p
                    className="mt-3 font-read text-[1rem] text-ink-soft leading-loose"
                    key={j}
                  >
                    <EmailText text={p} />
                  </p>
                ))}
                {section.privacy && (
                  <p className="mt-3 font-read text-[1rem]">
                    <LocalizedLink className={LINK} to="/privacy">
                      {c.privacyLink}
                    </LocalizedLink>
                  </p>
                )}
                {section.contact && (
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <DoodleButton
                      render={<LocalizedLink to="/feedback" />}
                      size="sm"
                      tone="blue"
                    >
                      {c.feedback}
                    </DoodleButton>
                    <DoodleButton
                      icon={<span className="i-hugeicons-mail-01" />}
                      render={<a href={`mailto:${site.email}`} />}
                      size="sm"
                      tone="plain"
                    >
                      {site.email}
                    </DoodleButton>
                    {site.authorLinks.map((link) => (
                      <DoodleButton
                        icon={
                          <span
                            className={
                              link.name === "X"
                                ? "i-hugeicons-new-twitter"
                                : "i-hugeicons-github"
                            }
                          />
                        }
                        key={link.url}
                        render={
                          <a
                            aria-label={`${link.name} ${link.handle}`}
                            href={link.url}
                            rel="me noopener noreferrer"
                            target="_blank"
                          />
                        }
                        size="sm"
                        tone="plain"
                      >
                        {link.handle}
                      </DoodleButton>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        </DoodleCard>
      </div>
    </div>
  );
}
