/**
 * Board types (board.ts) and the xiangqi rules (xiangqi/rules.ts) under
 * their historical path. New code should use `VariantGame` through
 * `createGame(variant)` rather than the xiangqi functions directly.
 */
export * from "./board";
export * from "./xiangqi/rules";
