/**
 * Workshop 「声音」 section: the selected piece's voice (one of the shared
 * presets, stored in the set's `sounds` so opponents hear it too) + ▶ 试听.
 */
import {
  PIECE_NAMES,
  type PieceType,
  type Side,
  SOUND_PRESETS,
  type SoundPresetId,
} from "@papergenerals/game";
import { DoodleButton, RoughBox } from "@/components/doodle";
import { audio, useAudioSettings } from "@/game/audio";

/** What the 默认 voice is for each piece type. */
export const DEFAULT_VOICE_LABELS: Record<PieceType, string> = {
  K: "猫头鹰「呼呼」",
  A: "小蜜蜂「嗡嗡」",
  B: "小象「嘟——」",
  N: "小马「哒哒·咴」",
  R: "小木车「咕噜噜」",
  C: "小火炮「嘭·啵」",
  P: "小兵「嘿！」",
};

export const SOUND_PRESET_LABELS: Record<SoundPresetId, [string, string]> = {
  default: ["默认", "每种棋子自己的叫声"],
  spring: ["弹簧", "boing~ 弹一下"],
  woodblock: ["木鱼", "笃笃，清脆的木头声"],
  whistle: ["口哨", "滑音口哨"],
  drum: ["小鼓", "咚！吃子时打一串"],
  bubble: ["啵啵", "冒两个泡泡"],
  bell: ["铃铛", "叮～"],
  mute: ["静音", "这个棋子不出声"],
  meow: ["喵", "小猫叫一声，吃子时喵喵"],
  dingdong: ["叮咚", "甜甜的两声门铃"],
  gong: ["小锣", "哐～ 鸣锣开道"],
  wardrum: ["战鼓", "咚！擂鼓出征"],
  beep: ["哔哔", "小机器人哔哔叫"],
  roar: ["嗷呜", "小恐龙奶声奶气地吼"],
};

export function PieceSoundControls({
  type,
  side,
  value,
  onPick,
}: {
  type: PieceType;
  side: Side;
  value: SoundPresetId;
  onPick: (preset: SoundPresetId) => void;
}) {
  const s = useAudioSettings();
  const silent = !s.enabled || !s.voice.on || s.voice.volume === 0;
  return (
    <section className="mt-4" data-testid="sound-panel">
      <h3 className="mb-1.5 flex flex-wrap items-baseline gap-x-2.5 font-hand text-[26px] leading-tight text-ink-soft">
        声音
        <small className="font-cute text-[15px] text-faint">
          「{PIECE_NAMES[side][type]}」走动时的叫声 · 对手也听得到
        </small>
      </h3>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {SOUND_PRESETS.map((id) => {
          const on = value === id;
          return (
            <button
              aria-pressed={on}
              className="dd-focus relative isolate px-1 py-1.5 text-[15px] whitespace-nowrap transition-transform hover:-rotate-2"
              data-sound={id}
              key={id}
              onClick={() => {
                onPick(id);
                audio.preview(type, side, id);
              }}
              title={
                id === "default"
                  ? DEFAULT_VOICE_LABELS[type]
                  : SOUND_PRESET_LABELS[id][1]
              }
              type="button"
            >
              <RoughBox
                bg={on ? "#e4f0fb" : "#fffdf6"}
                radius={10}
                stroke={on ? "#2a3488" : "#4a4558"}
                strokeWidth={on ? 2.2 : 1.3}
              />
              {SOUND_PRESET_LABELS[id][0]}
              {on ? " ✓" : ""}
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <DoodleButton
          data-testid="sound-preview"
          disabled={value === "mute"}
          onClick={() => audio.preview(type, side, value)}
          size="xs"
          tone="blue"
        >
          ▶ 试听
        </DoodleButton>
        <span className="font-hand text-[17px] text-faint">
          {value === "default"
            ? DEFAULT_VOICE_LABELS[type]
            : SOUND_PRESET_LABELS[value][1]}
          {silent && " · 棋子语音已关闭（对局里点 🔊 打开）"}
        </span>
      </div>
    </section>
  );
}
