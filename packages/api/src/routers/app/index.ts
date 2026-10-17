import { aiRouter } from "./ai";
import { feedbackRouter } from "./feedback";
import { gameRouter } from "./game";
import { appUserRouter } from "./user";

export const appRouter = {
  ai: aiRouter,
  feedback: feedbackRouter,
  game: gameRouter,
  user: appUserRouter,
};
