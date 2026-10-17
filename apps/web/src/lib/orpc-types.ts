import type { InferClientOutputs } from "@orpc/client";
import type { client } from "./orpc";

export type ClientOutputs = InferClientOutputs<typeof client>;

// Feedback Types
export type FeedbackListOutput = ClientOutputs["app"]["feedback"]["list"];
export type FeedbackPanelListOutput =
  ClientOutputs["panel"]["feedback"]["list"];
