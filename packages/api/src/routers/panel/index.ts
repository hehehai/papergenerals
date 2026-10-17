import { feedbackPanelRouter } from "./feedback";
import { statRouter } from "./stat";
import { userRouter } from "./user";

export const panelRouter = {
  user: userRouter,
  stat: statRouter,
  feedback: feedbackPanelRouter,
};
