import { feedbackRouter } from "./feedback";
import { appUserRouter } from "./user";

export const appRouter = {
  feedback: feedbackRouter,
  user: appUserRouter,
};
