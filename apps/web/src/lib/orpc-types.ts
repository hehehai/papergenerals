import type { InferClientOutputs } from "@orpc/client";
import type { client } from "./orpc";

export type ClientOutputs = InferClientOutputs<typeof client>;
