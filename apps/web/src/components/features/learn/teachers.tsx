/**
 * The two little teachers of the lessons: 豆豆 / Doudou (a: 云夏 / Ana) and
 * 米粒 / Mili (b: 晓伊 / Maisie), drawn with the hand-drawn avatar kit.
 */
import type { AvatarConfig } from "@papergenerals/game";
import { useIntlayer } from "react-intlayer";
import { PgAvatar } from "@/components/doodle";
import type { Speaker } from "@/game/learn/types";

export const TEACHER_AVATARS: Record<Speaker, AvatarConfig> = {
  a: { v: 1, base: "hatkid", expr: "laugh", bg: "stars", stickers: [] },
  b: {
    v: 1,
    base: "bunkid",
    expr: "smile",
    bg: "dots",
    color: "pink",
    stickers: [],
  },
};

export function useTeacherNames(): Record<Speaker, string> {
  const { teachers } = useIntlayer("learn");
  return { a: teachers.a.value, b: teachers.b.value };
}

export function TeacherAvatar({
  who,
  size = 44,
  className,
}: {
  who: Speaker;
  size?: number;
  className?: string;
}) {
  const names = useTeacherNames();
  return (
    <PgAvatar
      className={className}
      config={TEACHER_AVATARS[who]}
      name={names[who]}
      size={size}
    />
  );
}
