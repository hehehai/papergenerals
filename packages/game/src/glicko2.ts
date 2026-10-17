/**
 * Glicko-2 rating system (Glickman, 2013 — "Example of the Glicko-2 system").
 * Ratings are on the familiar 1500-centred scale; conversion happens inside.
 */

export interface Rating {
  rating: number;
  rd: number;
  volatility: number;
}

export interface MatchResult {
  opponent: Rating;
  /** 1 = win, 0.5 = draw, 0 = loss */
  score: number;
}

export const DEFAULT_RATING: Rating = {
  rating: 1500,
  rd: 350,
  volatility: 0.06,
};

const SCALE = 173.7178;
const TAU = 0.5;
const EPSILON = 0.000001;
const MIN_RD = 30;
const MAX_RD = 350;

const g = (phi: number) =>
  1 / Math.sqrt(1 + (3 * phi * phi) / (Math.PI * Math.PI));
const E = (mu: number, muJ: number, phiJ: number) =>
  1 / (1 + Math.exp(-g(phiJ) * (mu - muJ)));

export function updateRating(player: Rating, results: MatchResult[]): Rating {
  const mu = (player.rating - 1500) / SCALE;
  const phi = player.rd / SCALE;
  const sigma = player.volatility;

  if (results.length === 0) {
    const phiStar = Math.sqrt(phi * phi + sigma * sigma);
    return { ...player, rd: Math.min(MAX_RD, phiStar * SCALE) };
  }

  let vInv = 0;
  let deltaSum = 0;
  for (const { opponent, score } of results) {
    const muJ = (opponent.rating - 1500) / SCALE;
    const phiJ = opponent.rd / SCALE;
    const e = E(mu, muJ, phiJ);
    vInv += g(phiJ) ** 2 * e * (1 - e);
    deltaSum += g(phiJ) * (score - e);
  }
  const v = 1 / vInv;
  const delta = v * deltaSum;

  // Volatility via the Illinois algorithm.
  const a = Math.log(sigma * sigma);
  const f = (x: number) => {
    const ex = Math.exp(x);
    return (
      (ex * (delta * delta - phi * phi - v - ex)) /
        (2 * (phi * phi + v + ex) ** 2) -
      (x - a) / (TAU * TAU)
    );
  };
  let A = a;
  let B: number;
  if (delta * delta > phi * phi + v)
    B = Math.log(delta * delta - phi * phi - v);
  else {
    let k = 1;
    while (f(a - k * TAU) < 0) k++;
    B = a - k * TAU;
  }
  let fA = f(A);
  let fB = f(B);
  while (Math.abs(B - A) > EPSILON) {
    const C = A + ((A - B) * fA) / (fB - fA);
    const fC = f(C);
    if (fC * fB <= 0) {
      A = B;
      fA = fB;
    } else fA /= 2;
    B = C;
    fB = fC;
  }
  const sigmaNew = Math.exp(A / 2);
  const phiStar = Math.sqrt(phi * phi + sigmaNew * sigmaNew);
  const phiNew = 1 / Math.sqrt(1 / (phiStar * phiStar) + 1 / v);
  const muNew = mu + phiNew * phiNew * deltaSum;

  return {
    rating: muNew * SCALE + 1500,
    rd: Math.max(MIN_RD, Math.min(MAX_RD, phiNew * SCALE)),
    volatility: sigmaNew,
  };
}

/** Rate a single head-to-head game. `scoreA` is from A's perspective. */
export function rateGame(
  a: Rating,
  b: Rating,
  scoreA: number
): [Rating, Rating] {
  return [
    updateRating(a, [{ opponent: b, score: scoreA }]),
    updateRating(b, [{ opponent: a, score: 1 - scoreA }]),
  ];
}

// ---------------------------------------------------------------- ranks
export const RANKS = [
  { min: 0, name: "白纸", nameEn: "Blank Page" },
  { min: 1300, name: "铅笔", nameEn: "Pencil" },
  { min: 1500, name: "墨客", nameEn: "Ink Scholar" },
  { min: 1700, name: "书生", nameEn: "Scribe" },
  { min: 1900, name: "丹青", nameEn: "Painter" },
  { min: 2100, name: "谈兵宗师", nameEn: "Paper General" },
] as const;

export function rankFor(rating: number) {
  let current: (typeof RANKS)[number] = RANKS[0];
  for (const r of RANKS) if (rating >= r.min) current = r;
  const idx = RANKS.indexOf(current);
  const next = RANKS[idx + 1] ?? null;
  return { ...current, next };
}
