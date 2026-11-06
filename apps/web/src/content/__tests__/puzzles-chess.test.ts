/**
 * The chess 每日一题 library: every puzzle passes the checks of
 * src/content/puzzles/check.ts (legal, solved by its moves, one answer,
 * nothing faster), and the fast search agrees with the slow one.
 */
import { describe } from "vite-plus/test";
import file from "../puzzles/chess.json";
import type { PuzzleFile } from "../puzzles/types";
import { libraryTests } from "./puzzle-library";

describe("chess library", () => libraryTests("chess", file as PuzzleFile));
