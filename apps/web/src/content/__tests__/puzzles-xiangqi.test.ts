/**
 * The xiangqi 每日一题 library: every puzzle passes the checks of
 * src/content/puzzles/check.ts (legal, solved by its moves, one answer,
 * nothing faster), and the fast search agrees with the slow one.
 */
import { describe } from "vite-plus/test";
import file from "../puzzles/xiangqi.json";
import type { PuzzleFile } from "../puzzles/types";
import { libraryTests } from "./puzzle-library";

describe("xiangqi library", () => libraryTests("xiangqi", file as PuzzleFile));
