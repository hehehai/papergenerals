/** 龙与骑士 — the castle tower and its little dragon. */
import {
  type Body,
  blob,
  clipped,
  dot,
  E,
  face,
  group,
  INK,
  line,
  plain,
  taper,
  WHITE,
  WOOD,
  YEL,
} from "./kit";
import { type Tone, deep, gold, side, tone } from "./pencils";

const BELLY: Tone = { fill: "#e7c47c", light: "#fff2cc", line: "#7a5a20" };
const FIRE: Tone = { fill: "#f08c00", light: "#ffe066", line: "#a0420a" };
const FROST: Tone = { fill: "#74c0fc", light: "#e7f5ff", line: "#1c5a8a" };

// ---------------------------------------------------------------- 车

/** 车 — 城堡塔楼: a round tower with battlements, a banner and a door. */
export const tower: Body = (pen, p) => {
  // banner on top
  line(
    pen,
    [
      [0, -70],
      [0, -92],
    ],
    { stroke: WOOD.fill, sw: 2.2 }
  );
  blob(
    pen,
    "M0,-91 Q9,-93 17,-89 L13,-85 L17,-81 Q9,-84 0,-82 Z",
    gold(1.2, 1.6)
  );
  // walls (side-colour bricks)
  const wall = "M-19,-58 L19,-58 L22,-2 Q0,1 -22,-2 Z";
  blob(pen, wall, side(p));
  clipped(pen, wall, () => {
    for (let r = 0; r < 7; r++) {
      const y = -52 + r * 7.5;
      plain(pen, `M-24,${y} L24,${y}`, p.dark, 1);
      for (let x = -20 + (r % 2) * 5; x < 24; x += 10)
        plain(pen, `M${x},${y} L${x},${y + 7.5}`, p.dark, 1);
    }
  });
  // battlements
  blob(
    pen,
    "M-24,-58 L-24,-71 L-15,-71 L-15,-65 L-5,-65 L-5,-71 L5,-71 L5,-65 L15,-65 L15,-71 L24,-71 L24,-58 Q0,-55 -24,-58 Z",
    deep(p, 1.8)
  );
  // face in a window band, arched door
  blob(pen, "M-15,-50 Q0,-54 15,-50 L15,-30 Q0,-27 -15,-30 Z", {
    light: "#fff6e0",
    stroke: p.line,
    sw: 1.4,
  });
  face(pen, 0, -40, 0.86);
  blob(pen, "M-8,-1 L-8,-14 C-8,-22 8,-22 8,-14 L8,-1 Z", tone(WOOD, 1.6, 2.4));
  plain(pen, "M0,-20 L0,-1", WOOD.line, 1.2);
  dot(pen, 4, -9, 1.2, 1.2, YEL.fill);
};

// ---------------------------------------------------------------- 炮

/** 炮 — 小龙: a sitting baby dragon; red puffs fire, blue puffs frost. */
export const babyDragon: Body = (pen, p, s) => {
  const puff = s === "r" ? FIRE : FROST;
  // tail curling round the front
  blob(
    pen,
    taper(
      [
        [-12, -10],
        [-22, -6],
        [-28, -10],
        [-26, -17],
      ],
      7,
      3
    ),
    side(p, 1.6)
  );
  dot(pen, -27, -19, 2.4, 2.4, p.dark, 1, true);
  // wings
  for (const k of [-1, 1])
    blob(
      pen,
      `M${k * 9},-38 C${k * 16},-52 ${k * 28},-56 ${k * 31},-50 C${k * 27},-48 ${k * 27},-44 ${k * 29},-41 C${k * 24},-41 ${k * 22},-37 ${k * 23},-34 C${k * 18},-36 ${k * 14},-34 ${k * 9},-30 Z`,
      deep(p, 1.5)
    );
  // round body, belly plates, feet
  blob(
    pen,
    "M-15,-36 C-21,-26 -20,-10 -14,-3 Q0,0 14,-3 C20,-10 21,-26 15,-36 Z",
    side(p)
  );
  const belly =
    "M-8,-33 C-11,-24 -11,-12 -7,-5 Q0,-3 7,-5 C11,-12 11,-24 8,-33 Z";
  blob(pen, belly, tone(BELLY, 1.4, 3));
  clipped(pen, belly, () => {
    for (const y of [-27, -20, -13])
      plain(pen, `M-11,${y} Q0,${y + 2.5} 11,${y}`, BELLY.line, 1);
  });
  for (const x of [-8, 8]) blob(pen, E(x, -2.5, 5, 3), side(p, 1.4));
  // head, spikes, little horns
  for (const [x, y] of [
    [-6, -68],
    [0, -70],
    [6, -68],
  ] as const)
    blob(
      pen,
      `M${x - 3},${y + 3} L${x},${y - 3} L${x + 3},${y + 3} Z`,
      deep(p, 1.1)
    );
  for (const k of [-1, 1])
    blob(
      pen,
      taper(
        [
          [k * 10, -62],
          [k * 14, -68],
          [k * 17, -70],
        ],
        3.6,
        1.4
      ),
      tone(BELLY, 1.1, 1.6)
    );
  blob(pen, E(0, -50, 17, 15), side(p, 1.9));
  blob(pen, E(0, -44, 9.5, 6.5), tone(BELLY, 1.3, 3));
  dot(pen, -3, -45, 1, 1.4, INK);
  dot(pen, 3, -45, 1, 1.4, INK);
  face(pen, 0, -53, 0.78);
  // a puff of fire / frost out to the side (part of the paper)
  group(pen, 13, -45, -0.35, () => {
    blob(
      pen,
      "M0,0 C6,-4 12,-6 16,-3 C20,-8 28,-6 28,0 C33,2 32,9 26,9 C24,14 16,13 14,9 C9,10 4,6 0,0 Z",
      tone(puff, 1.4, 2.2)
    );
    if (s === "r") plain(pen, "M8,1 Q14,-2 20,2 Q24,4 22,6", "#e8590c", 1.4);
    else
      plain(
        pen,
        "M18,-1 L18,7 M14,3 L22,3 M15,0 L21,6 M21,0 L15,6",
        WHITE,
        1.3
      );
  });
};
