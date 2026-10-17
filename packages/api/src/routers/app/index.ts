import { feedbackRouter } from "./feedback";
import { gameRouter } from "./game";
import { appUserRouter } from "./user";

export const appRouter = {
  feedback: feedbackRouter,
  game: gameRouter,
  user: appUserRouter,
};
