/**
 * How each emote moves (on top of its 3-frame flipbook): one CSS motion
 * preset per emote (emote-sprite.css) and the sound it makes
 * (game/audio/emote-sounds.ts). Plain data: pages can import it cheaply.
 */
import type { EmoteId } from "@papergenerals/game";

export type EmoteMotion =
  /** a beat: grows a little and back (clap, love…) */
  | "pulse"
  /** jitters sideways (nervous, angry, boom) */
  | "shake"
  /** hops up and lands (jump, 666, cheer…) */
  | "hop"
  /** drifts up and down slowly (sleepy, tea) */
  | "float"
  /** tilts back and forth (huh, giggle, lol…) */
  | "wiggle"
  /** sways gently (most) */
  | "sway";

export type EmoteSound =
  | "clap"
  | "ding"
  | "fanfare"
  | "boing"
  | "bounce"
  | "thud"
  | "ooh"
  | "drip"
  | "gasp"
  | "huh"
  | "crunch"
  | "pop"
  | "sip"
  | "giggle"
  | "checkmate"
  | "boom"
  | "whoosh"
  | "chime"
  | "ticktock"
  | "sob"
  | "grumble"
  | "heartbeat"
  | "snore";

export const EMOTE_STYLE: Record<
  EmoteId,
  { motion: EmoteMotion; sound: EmoteSound }
> = {
  nice: { motion: "sway", sound: "ding" },
  clap: { motion: "pulse", sound: "clap" },
  genius: { motion: "pulse", sound: "ding" },
  crown: { motion: "sway", sound: "fanfare" },
  "666": { motion: "hop", sound: "bounce" },
  solid: { motion: "sway", sound: "thud" },
  cheer: { motion: "hop", sound: "bounce" },
  wow: { motion: "pulse", sound: "ooh" },
  jump: { motion: "hop", sound: "boing" },
  sweat: { motion: "wiggle", sound: "drip" },
  "no-way": { motion: "wiggle", sound: "gasp" },
  huh: { motion: "wiggle", sound: "huh" },
  melon: { motion: "sway", sound: "crunch" },
  tea: { motion: "float", sound: "sip" },
  popcorn: { motion: "sway", sound: "pop" },
  giggle: { motion: "wiggle", sound: "giggle" },
  lol: { motion: "wiggle", sound: "giggle" },
  check: { motion: "pulse", sound: "checkmate" },
  chomp: { motion: "pulse", sound: "crunch" },
  boom: { motion: "shake", sound: "boom" },
  leap: { motion: "hop", sound: "whoosh" },
  castle: { motion: "sway", sound: "whoosh" },
  promote: { motion: "hop", sound: "fanfare" },
  handshake: { motion: "sway", sound: "chime" },
  again: { motion: "hop", sound: "chime" },
  nervous: { motion: "shake", sound: "ticktock" },
  cry: { motion: "wiggle", sound: "sob" },
  angry: { motion: "shake", sound: "grumble" },
  love: { motion: "pulse", sound: "heartbeat" },
  sleepy: { motion: "float", sound: "snore" },
};
