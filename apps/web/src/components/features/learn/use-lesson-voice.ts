/**
 * The teachers' voices of a course: the recordings' manifest, one narrator
 * (narrator.ts) at the 教程配音 volume, which line plays, and speaking a
 * step's lines (on its own when auto-play is on, after the first click the
 * browser asks for).
 */
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useLocale } from "react-intlayer";
import { useAudioSettings, useGameAudio } from "@/game/audio";
import { busGain } from "@/game/audio/settings";
import { type CourseEntry, lineUrl } from "@/game/learn/courses";
import { Narrator, type NarratorLine } from "@/game/learn/narrator";
import type { Line } from "@/game/learn/text";
import type { AudioManifest, LessonLocale } from "@/game/learn/voices";

const IDLE_NARRATION: NarratorLine = {
  playing: false,
  key: null,
  blocked: false,
  loading: false,
};

export function useLessonVoice(entry: CourseEntry, autoplay: boolean) {
  const variant = entry.course.variant;
  const { locale } = useLocale();
  const lessonLocale: LessonLocale = String(locale).startsWith("en")
    ? "en"
    : "zh";
  const [manifest, setManifest] = useState<AudioManifest | null>(null);
  useEffect(() => {
    let live = true;
    void entry.manifest().then((m) => live && setManifest(m));
    return () => {
      live = false;
    };
  }, [entry]);
  const narrator = useMemo(() => new Narrator(), []);
  useEffect(() => () => narrator.dispose(), [narrator]);
  const narration = useSyncExternalStore(
    narrator.subscribe,
    narrator.getLine,
    () => IDLE_NARRATION
  );
  const settings = useAudioSettings();
  const volume = busGain(settings, "tutor");
  const muted = volume <= 0;
  useEffect(() => narrator.setVolume(volume), [narrator, volume]);
  useGameAudio(false);
  const [needsTap, setNeedsTap] = useState(false);
  const manifestRef = useRef(manifest);
  useEffect(() => {
    manifestRef.current = manifest;
  }, [manifest]);
  const pendingIntro = useRef<Line[] | null>(null);

  const speak = useCallback(
    (lines: Line[]) => {
      const m = manifestRef.current;
      if (!m) {
        pendingIntro.current = lines;
        return;
      }
      const items = lines.map((l) => ({
        key: l.key,
        src: lineUrl(m, variant, lessonLocale, l.key),
      }));
      if (items.every((item) => !item.src)) return;
      void narrator.play(items).then((r) => {
        if (r === "blocked") setNeedsTap(true);
        else setNeedsTap(false);
      });
    },
    [narrator, variant, lessonLocale]
  );
  // Lines asked for before the manifest arrived.
  useEffect(() => {
    if (manifest && pendingIntro.current) {
      const lines = pendingIntro.current;
      pendingIntro.current = null;
      speak(lines);
    }
  }, [manifest, speak]);
  const intro = useCallback(
    (lines: Line[]) => {
      narrator.stop();
      if (!autoplay || muted || !lines.length) return;
      const m = manifestRef.current;
      if (m && lines.every((l) => !lineUrl(m, variant, lessonLocale, l.key)))
        return;
      // Before any click the browser refuses to play: offer the button.
      const active =
        typeof navigator !== "undefined" &&
        (navigator as { userActivation?: { hasBeenActive: boolean } })
          .userActivation?.hasBeenActive;
      if (active === false) {
        if (m) setNeedsTap(true);
        return;
      }
      speak(lines);
    },
    [narrator, autoplay, muted, speak, variant, lessonLocale]
  );
  const stopSpeech = useCallback(() => narrator.stop(), [narrator]);

  return {
    narrator,
    narration,
    muted,
    needsTap,
    speak,
    intro,
    stopSpeech,
  };
}
