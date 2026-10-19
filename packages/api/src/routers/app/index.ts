import { workshopRouter } from "./workshop";
import { aiRouter } from "./ai";
import { feedbackRouter } from "./feedback";
import { gameRouter } from "./game";
import { appUserRouter } from "./user";

export const appRouter = {
  ai: aiRouter,
  workshop: workshopRouter,
  feedback: feedbackRouter,
  game: gameRouter,
  user: appUserRouter,
};
