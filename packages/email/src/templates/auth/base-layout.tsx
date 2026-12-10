import {
  Body,
  Column,
  Container,
  Head,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Text,
} from "react-email";
import { EMAIL_TEXT, type EmailLocale } from "./strings";
import {
  COLORS,
  emailAssets,
  FONTS,
  GOOGLE_FONTS_URL,
  type Sticker,
  WOBBLE,
} from "./theme";

interface BaseLayoutProps {
  locale?: EmailLocale;
  previewText: string;
  baseUrl: string;
  /** Handwritten title at the top of the card. */
  title: string;
  /** Character sticker next to the title. */
  sticker: Sticker;
  /** "Didn't ask for this?" note in the footer (ends before the help link). */
  footerText: string;
  children: React.ReactNode;
}

/**
 * A notebook page: grid paper, the 纸上谈兵 wordmark, a taped-on paper card
 * with a handwritten title and a character sticker, a pencil rule and a
 * small footer.
 */
export const BaseLayout = ({
  locale = "en",
  previewText,
  baseUrl,
  title,
  sticker,
  footerText,
  children,
}: BaseLayoutProps) => {
  const text = EMAIL_TEXT[locale];
  const fonts = FONTS[locale];
  const img = emailAssets(baseUrl);
  const stickerImg = img.sticker(sticker);
  const home = `${baseUrl}${locale === "en" ? "" : `/${locale}`}`;

  return (
    <Html
      lang={text.htmlLang}
      style={{
        backgroundColor: COLORS.paper,
        backgroundImage: `url(${img.grid})`,
      }}
    >
      <Head>
        <meta content="light only" name="color-scheme" />
        <meta content="light only" name="supported-color-schemes" />
        <link href={GOOGLE_FONTS_URL} rel="stylesheet" />
      </Head>
      <Preview>{previewText}</Preview>
      <Body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: COLORS.paper,
          backgroundImage: `url(${img.grid})`,
          backgroundRepeat: "repeat",
          fontFamily: fonts.read,
          color: COLORS.ink,
        }}
      >
        <Container
          style={{ maxWidth: 560, margin: "0 auto", padding: "28px 14px 36px" }}
        >
          {/* Wordmark */}
          <Section style={{ textAlign: "center", padding: "4px 0 14px" }}>
            <Link href={home}>
              <Img
                alt={text.brand}
                height={img.wordmark.height}
                src={img.wordmark.src}
                style={{ display: "inline-block", margin: "0 auto" }}
                width={img.wordmark.width}
              />
            </Link>
          </Section>

          {/* Tape holding the card */}
          <Section style={{ textAlign: "center", lineHeight: 0 }}>
            <Img
              alt=""
              height={img.tape.height}
              src={img.tape.src}
              style={{
                display: "inline-block",
                margin: "0 auto -17px",
                position: "relative",
                transform: "rotate(-2deg)",
              }}
              width={img.tape.width}
            />
          </Section>

          {/* The paper card */}
          <Section
            style={{
              backgroundColor: COLORS.card,
              border: `2px solid ${COLORS.ink}`,
              borderRadius: WOBBLE,
              boxShadow:
                "3px 5px 0 rgba(47,43,58,0.12), 2px 8px 18px rgba(80,60,30,0.12)",
              padding: "30px 30px 26px",
            }}
          >
            <Row>
              <Column style={{ verticalAlign: "bottom" }}>
                <Text
                  style={{
                    margin: 0,
                    fontFamily: fonts.title,
                    fontSize: locale === "en" ? 34 : 32,
                    lineHeight: 1.2,
                    color: COLORS.ink,
                  }}
                >
                  {title}
                </Text>
                <Img
                  alt=""
                  height={img.squiggle.height}
                  src={img.squiggle.src}
                  style={{ display: "block", marginTop: 4 }}
                  width={img.squiggle.width}
                />
              </Column>
              <Column
                align="right"
                style={{ width: stickerImg.width + 8, verticalAlign: "bottom" }}
              >
                <Img
                  alt=""
                  height={stickerImg.height}
                  src={stickerImg.src}
                  style={{ display: "inline-block", transform: "rotate(6deg)" }}
                  width={stickerImg.width}
                />
              </Column>
            </Row>

            {children}
          </Section>

          {/* Footer */}
          <Section style={{ padding: "22px 6px 0" }}>
            <Img
              alt=""
              height={img.divider.height}
              src={img.divider.src}
              style={{
                display: "block",
                width: "100%",
                maxWidth: 520,
                height: "auto",
              }}
              width={img.divider.width}
            />
            <Text
              style={{
                margin: "14px 0 0",
                fontSize: 12,
                lineHeight: 1.7,
                color: COLORS.muted,
              }}
            >
              {footerText}
              <Link
                href={`${home}/about`}
                style={{ color: COLORS.blue, textDecoration: "underline" }}
              >
                {text.help}
              </Link>
              {text.helpEnd}
            </Text>
            <Text
              style={{
                margin: "10px 0 0",
                fontFamily: fonts.hand,
                fontSize: 14,
                lineHeight: 1.6,
                color: COLORS.inkSoft,
              }}
            >
              <Img
                alt=""
                height={img.star.height}
                src={img.star.src}
                style={{
                  display: "inline-block",
                  verticalAlign: "middle",
                  marginRight: 6,
                }}
                width={img.star.width}
              />
              <Link
                href={home}
                style={{ color: COLORS.inkSoft, textDecoration: "none" }}
              >
                {text.signature}
              </Link>
              <Img
                alt=""
                height={img.heart.height}
                src={img.heart.src}
                style={{
                  display: "inline-block",
                  verticalAlign: "middle",
                  marginLeft: 6,
                }}
                width={img.heart.width}
              />
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};
