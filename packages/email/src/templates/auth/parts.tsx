import { Button, Link, Section, Text } from "react-email";
import { EMAIL_TEXT, type EmailLocale } from "./strings";
import { COLORS, emailAssets, FONTS, WOBBLE, WOBBLE_SMALL } from "./theme";

const paragraph = {
  margin: "14px 0 0",
  fontSize: 15,
  lineHeight: 1.75,
  color: COLORS.inkSoft,
} as const;

/** "{name}，你好：" / "Hi {name}," and the lines under it. */
export function Greeting({
  locale,
  name,
  lines,
}: {
  locale: EmailLocale;
  name: string;
  lines: string[];
}) {
  const text = EMAIL_TEXT[locale];
  return (
    <>
      <Text style={{ ...paragraph, marginTop: 22 }}>
        {text.helloBefore}
        <strong style={{ color: COLORS.ink }}>{name}</strong>
        {text.helloAfter}
      </Text>
      {lines.map((line) => (
        <Text key={line} style={paragraph}>
          {line}
        </Text>
      ))}
    </>
  );
}

/**
 * The code on a yellow sticky note, one paper slip per digit (like the code
 * boxes of the sign-in page). The digits stay one selectable string.
 */
export function CodeSlips({
  locale,
  code,
  label,
  hint,
}: {
  locale: EmailLocale;
  code: string;
  label: string;
  hint: string;
}) {
  const fonts = FONTS[locale];
  return (
    <Section
      style={{
        margin: "20px 0 4px",
        backgroundColor: COLORS.yellowLight,
        border: `2px dashed ${COLORS.yellowLine}`,
        borderRadius: WOBBLE,
        padding: "14px 10px 12px",
        textAlign: "center",
      }}
    >
      <Text
        style={{
          margin: "0 0 10px",
          fontFamily: fonts.hand,
          fontSize: 15,
          color: COLORS.yellowLine,
        }}
      >
        {label}
      </Text>
      {/* Inline slips in one line, so plain-text mail reads "482913". */}
      <div style={{ whiteSpace: "nowrap", lineHeight: "60px" }}>
        {[...code].map((digit, i) => (
          <span
            // Fixed-length code: the position is the identity.
            // biome-ignore lint/suspicious/noArrayIndexKey: see above
            key={i}
            style={{
              display: "inline-block",
              width: 40,
              height: 52,
              margin: "0 4px",
              lineHeight: "52px",
              verticalAlign: "middle",
              backgroundColor: COLORS.card,
              border: `2px solid ${COLORS.ink}`,
              borderRadius: WOBBLE_SMALL,
              boxShadow: "0 3px 0 rgba(47,43,58,0.18)",
              fontFamily: fonts.hand,
              fontSize: 32,
              color: COLORS.ink,
              textAlign: "center",
              transform: `rotate(${[-2, 1.5, -1, 2, -1.5, 1][i % 6]}deg)`,
            }}
          >
            {digit}
          </span>
        ))}
      </div>
      <Text
        style={{
          margin: "12px 0 0",
          fontSize: 13,
          lineHeight: 1.6,
          color: COLORS.inkSoft,
        }}
      >
        {hint}
      </Text>
    </Section>
  );
}

/** The red pencil-hatched button of the site (DoodleButton tone="red"). */
export function DoodleButton({
  locale,
  href,
  children,
  baseUrl,
}: {
  locale: EmailLocale;
  href: string;
  children: React.ReactNode;
  baseUrl: string;
}) {
  const img = emailAssets(baseUrl);
  return (
    <Section style={{ textAlign: "center", margin: "24px 0 6px" }}>
      <Button
        href={href}
        style={{
          display: "inline-block",
          backgroundColor: COLORS.redFill,
          backgroundImage: `url(${img.hatchRed})`,
          border: `2px solid ${COLORS.redLine}`,
          borderRadius: WOBBLE,
          boxShadow: `0 3px 0 ${COLORS.redLine}`,
          color: COLORS.ink,
          fontFamily: FONTS[locale].hand,
          fontSize: 21,
          lineHeight: 1.2,
          padding: "13px 40px",
          textDecoration: "none",
        }}
      >
        {children}
      </Button>
    </Section>
  );
}

/** "Button doesn't work? Copy this link" on a dashed slip. */
export function LinkFallback({
  locale,
  url,
}: {
  locale: EmailLocale;
  url: string;
}) {
  return (
    <Section
      style={{
        marginTop: 20,
        border: "1.5px dashed rgba(74,69,88,0.35)",
        borderRadius: WOBBLE_SMALL,
        padding: "10px 12px",
      }}
    >
      <Text
        style={{
          margin: 0,
          fontSize: 12,
          lineHeight: 1.6,
          color: COLORS.muted,
        }}
      >
        {EMAIL_TEXT[locale].copyLink}
      </Text>
      <Link
        href={url}
        style={{
          display: "block",
          marginTop: 4,
          fontSize: 12,
          lineHeight: 1.5,
          color: COLORS.blue,
          wordBreak: "break-all",
        }}
      >
        {url}
      </Link>
    </Section>
  );
}

/** Small grey line under the button (expiry etc.). */
export function Note({ children }: { children: React.ReactNode }) {
  return (
    <Text
      style={{
        margin: "10px 0 0",
        fontSize: 13,
        lineHeight: 1.6,
        color: COLORS.muted,
        textAlign: "center",
      }}
    >
      {children}
    </Text>
  );
}
