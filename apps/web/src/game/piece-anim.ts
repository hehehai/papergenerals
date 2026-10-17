/** Set-wide idle animations (待机动画), applied to the figure holder. */
import type { IdleAnim } from "@papergenerals/game";

/** Procedural idle animation of a standing figure. */
export function idlePose(kind: IdleAnim, t: number, phase: number) {
  const pose = { yaw: 0, roll: 0, hop: 0, sx: 1, sy: 1 };
  switch (kind) {
    case "sway":
      pose.yaw = Math.sin(t * 0.7 + phase) * 0.25;
      pose.roll = Math.sin(t * 1.6 + phase) * 0.05;
      pose.hop = Math.max(0, Math.sin(t * 3.2 + phase)) * 0.015;
      break;
    case "breathe": {
      const b = Math.sin(t * 2.2 + phase);
      pose.sy = 1 + b * 0.06;
      pose.sx = 1 - b * 0.03;
      pose.yaw = Math.sin(t * 0.4 + phase) * 0.06;
      break;
    }
    case "bounce": {
      const p = (t * 1.7 + phase / (Math.PI * 2)) % 1;
      const air = Math.sin(Math.PI * p);
      pose.hop = air * 0.14;
      // stretch in the air, squash on landing
      pose.sy = 1 + (air - 0.45) * 0.12;
      pose.sx = 1 - (air - 0.45) * 0.05;
      pose.yaw = Math.sin(t * 0.9 + phase) * 0.1;
      break;
    }
    case "still":
      break;
  }
  return pose;
}
