/**
 * Waiting / share page of a room (mockup 02-room-share): room code, QR code,
 * link + share buttons on the left; seats and the (read-only) room settings
 * on the right. Shown while the room status is `waiting`.
 */
import { type RoomState, type Side, variantOf } from "@papergenerals/game";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { useState } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import {
  DoodleButton,
  DoodleCard,
  DoodleInput,
  RoughBox,
  StickyNote,
  Underline,
} from "@/components/doodle";
import {
  canWebShare,
  copyText,
  isWeChat,
  shareOrCopy,
  useFlag,
  useRoomLink,
} from "../common/share";
import { VariantBadge } from "../common/variant-ui";

import { QrCode, saveQrPng } from "./room-qr";
import { Settings } from "./room-settings-card";
import { AudienceBench } from "./audience-bench";
import {
  Decorations,
  DownloadIcon,
  EyeIcon,
  LinkIcon,
  RoundAction,
  Seat,
  ShareIcon,
} from "./waiting-parts";

export function RoomWaiting({
  state,
  onKick,
  onSit,
}: {
  state: RoomState;
  /** The host's 「请出房间」 on the audience strip. */
  onKick: (key: string) => void;
  /** A watcher (watch link) takes the free seat. */
  onSit?: () => void;
}) {
  const link = useRoomLink(state.code);
  const watchLink = useRoomLink(state.code, true);
  const allowSpectators = state.settings.allowSpectators !== false;
  const seated = state.you.side;
  // Client-only route (ssr: false), so the browser can be asked right away.
  const [wechat] = useState(isWeChat);
  const [webShare] = useState(canWebShare);
  const { share, waiting: c } = useIntlayer("room");
  const n = useIntlayer("room-focus").next;
  const canSit = !seated && !!state.vacant?.length && !!onSit;
  const { locale } = useLocale();
  const variant = variantOf(state.settings);
  const chess = variant === "chess";
  const inviteText =
    variant === "chess"
      ? share.inviteChess
      : variant === "shogi"
        ? share.inviteShogi
        : share.invite;
  const watchText =
    variant === "chess"
      ? share.watchChess
      : variant === "shogi"
        ? share.watchShogi
        : share.watch;
  const shareData = {
    title: share.title.value,
    text: inviteText({ code: state.code }).value,
    url: link,
  };
  const [copied, flagCopied] = useFlag();
  const [invited, flagInvited] = useFlag();
  const [watchCopied, flagWatch] = useFlag();
  const inviteWatch = async () => {
    const r = await shareOrCopy({
      title: share.title.value,
      text: watchText({ code: state.code }).value,
      url: watchLink,
    });
    if (r === "copied") flagWatch();
  };
  const invite = async () => {
    const r = await shareOrCopy(shareData);
    if (r === "copied") flagInvited();
  };
  const copy = async () => {
    if (await copyText(link)) flagCopied();
  };

  // My seat first, then the other one.
  const first: Side =
    seated ?? (state.players.r || !state.players.b ? "r" : "b");
  const second: Side = first === "r" ? "b" : "r";

  return (
    <div
      className="paper-grid absolute inset-0 z-20 overflow-y-auto"
      data-testid="room-waiting"
    >
      <Decorations />
      <div className="relative mx-auto max-w-[1360px] px-4 pt-4 pb-10 lg:px-14 lg:pt-10">
        {/* header */}
        <header className="flex flex-wrap items-center gap-x-8 gap-y-1">
          <LocalizedLink
            className="font-hand text-[22px] text-ink-soft hover:text-ink"
            to="/"
          >
            {c.back}
          </LocalizedLink>
          <h1 className="font-brush text-[42px] leading-tight text-ink lg:text-[60px]">
            <Underline color="#3c4fae" seed={2}>
              {seated ? c.titleHost : c.titleGuest}
            </Underline>
          </h1>
          <p className="font-hand text-[20px] text-faint lg:text-[24px]">
            {seated ? c.subHost : c.subGuest}
          </p>
        </header>

        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-[100px]">
          {/* left: code, QR, link, share */}
          <DoodleCard className="px-5 pt-5 pb-6 lg:px-8 lg:pt-7" seed="share">
            <div className="font-hand text-[24px] text-ink-soft">{c.code}</div>
            <div
              className="relative isolate mt-1 inline-block px-5 py-1"
              data-testid="room-code"
            >
              <RoughBox
                bg="#fde6d4"
                fill="#f39a6a"
                hachureGap={7}
                stroke="#c8401f"
                strokeWidth={2.6}
              />
              <span className="font-cute text-[48px] tracking-[0.06em] text-[#c8401f] lg:text-[64px]">
                XQ-{state.code}
              </span>
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-hand text-[18px] text-faint">
              <VariantBadge
                className="text-[16px]"
                variant={variantOf(state.settings)}
              />
              {c.codeHint}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <QrCode
                className="w-[168px] lg:w-[184px]"
                label={c.qrLabel({ code: `XQ-${state.code}` }).value}
                text={link}
              />
              <div className="font-hand text-[24px] leading-[1.6] text-ink-soft">
                {c.scan1}
                <br />
                {c.scan2}
                <br />
                {c.scan3}
                <div className="font-hand text-[18px] text-faint">
                  {c.noApp}
                </div>
              </div>
            </div>

            <DoodleInput
              aria-label={c.linkLabel.value}
              end={
                <DoodleButton onClick={copy} size="sm" tone="yellow">
                  {copied ? c.copied : c.copy}
                </DoodleButton>
              }
              frameClassName="mt-5"
              onFocus={(e) => e.currentTarget.select()}
              readOnly
              start={<span aria-hidden>🔗</span>}
              value={link}
            />

            <div className="mt-5 flex flex-wrap items-end justify-between gap-5">
              <div className="flex flex-wrap items-start gap-4">
                {webShare && (
                  <RoundAction
                    icon={<ShareIcon />}
                    label={c.systemShare.value}
                    onClick={invite}
                    tone="green"
                  />
                )}
                <RoundAction
                  icon={<LinkIcon />}
                  label={copied ? c.copied.value : c.copyLink.value}
                  onClick={copy}
                  tone="yellow"
                />
                <RoundAction
                  icon={<DownloadIcon />}
                  label={c.saveQr.value}
                  onClick={() =>
                    void saveQrPng(link, {
                      caption: (chess ? c.qrCaptionChess : c.qrCaption)({
                        code: state.code,
                      }).value,
                      file: c.qrFile({ code: state.code }).value,
                      locale,
                    })
                  }
                  tone="blue"
                />
                {allowSpectators && (
                  <RoundAction
                    icon={<EyeIcon />}
                    label={watchCopied ? c.copied.value : c.inviteWatch.value}
                    onClick={inviteWatch}
                    testId="invite-watch"
                    tone="red"
                  />
                )}
              </div>
              <StickyNote
                className="ml-auto w-fit max-w-[250px] font-hand text-[20px] leading-snug text-[#3a3020]"
                rotate={-3}
              >
                {c.autoStart1}
                <br />
                {c.autoStart2}
                <br />
                {c.autoStart3}
              </StickyNote>
            </div>
          </DoodleCard>

          {/* right: seats + settings */}
          <DoodleCard className="px-5 pt-5 pb-6 lg:px-8 lg:pt-7" seed="seats">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-hand text-[30px] text-ink">
                {c.waitingFoe}
                <span className="pg-wiggle inline-block">…</span>
              </h2>
            </div>

            <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 lg:gap-4">
              <Seat
                chess={chess}
                invited={invited}
                onInvite={invite}
                player={state.players[first]}
                side={first}
                you={seated === first}
              />
              <span className="font-brush text-[44px] text-ink lg:text-[64px]">
                {c.versus}
              </span>
              <Seat
                chess={chess}
                invited={invited}
                onInvite={invite}
                player={state.players[second]}
                side={second}
                you={seated === second}
              />
            </div>

            {state.spectators > 0 && (
              <AudienceBench
                className="mt-4"
                layout="strip"
                onKick={onKick}
                state={state}
              />
            )}

            <Settings state={state} />

            <div className="mt-6 flex flex-wrap gap-4">
              <DoodleButton render={<LocalizedLink to="/" />} size="md">
                {seated ? c.cancel : c.lobby}
              </DoodleButton>
              {canSit ? (
                <DoodleButton
                  className="min-w-0 flex-1"
                  data-testid="sit-now"
                  onClick={onSit}
                  size="md"
                  tone="red"
                >
                  {n.sitNow}
                </DoodleButton>
              ) : (
                <DoodleButton className="min-w-0 flex-1" disabled size="md">
                  {c.start}
                </DoodleButton>
              )}
            </div>
          </DoodleCard>
        </div>
      </div>

      {wechat && (
        <div
          className="fixed top-2 right-3 z-50 flex flex-col items-end"
          data-testid="wechat-hint"
        >
          <span className="mr-3 font-hand text-[36px] leading-none text-crayon-red">
            ↗
          </span>
          <StickyNote
            className="font-hand text-[20px] text-ink"
            rotate={2}
            tape={false}
          >
            {c.wechat}
          </StickyNote>
        </div>
      )}
    </div>
  );
}
