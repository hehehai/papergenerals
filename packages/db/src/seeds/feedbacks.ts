import { nanoid } from "nanoid";
import type { db as DbType } from "../index";
import { feedbacks } from "../schema/feedback";
import { insertInBatches } from "./insert-in-batches";

// Sample feedback data
const mockFeedbacks = [
  {
    title: "Dark mode toggle not working on mobile",
    content:
      "When I try to switch to dark mode on my iPhone, the toggle switches but the theme doesn't change. Works fine on desktop.",
    status: "REPLIED" as const,
    replyContent:
      "Thank you for reporting this! We've identified the issue with iOS Safari and pushed a fix. Please try clearing your cache and refreshing the page.",
  },
  {
    title: "Feature request: Export games as PGN/FEN",
    content:
      "It would be great to download my finished games (or at least copy a FEN of the final position) so I can analyse them elsewhere.",
    status: "PENDING" as const,
    replyContent: null,
  },
  {
    title: "Room link expired too quickly",
    content:
      "I shared a room link with a friend but by the time they opened it the room was gone. How long do rooms stay open?",
    status: "REPLIED" as const,
    replyContent:
      "Rooms stay open while at least one player is connected. We're adding a longer grace period so invite links survive a short wait.",
  },
  {
    title: "Love the hand-drawn pieces!",
    content:
      "Just wanted to say drawing my own 帅 and playing with it is amazing. My kids made a whole set. Great work!",
    status: "REPLIED" as const,
    replyContent:
      "Thank you so much for the kind words! We'd love to see the set — more drawing tools are coming soon.",
  },
  {
    title: "Board is slow on an old laptop",
    content:
      "The 3D board takes a while to load and drops frames when I rotate it. Is there a low-quality mode?",
    status: "PENDING" as const,
    replyContent: null,
  },
  {
    title: "Keyboard shortcuts?",
    content:
      "Are there keyboard shortcuts for undo-request or flipping the board? If so, where can I find them?",
    status: "REPLIED" as const,
    replyContent:
      "Not yet, but board flip and resign/draw shortcuts are on our list. We'll document them on the About page.",
  },
  {
    title: "Bug: Duplicate move sounds",
    content:
      "Sometimes the move sound plays twice when my opponent moves. Started happening after the last update.",
    status: "PENDING" as const,
    replyContent: null,
  },
  {
    title: "Request: Endgame puzzles",
    content:
      "Would love a daily 残局 puzzle mode. It would be a fun way to practise between games.",
    status: "PENDING" as const,
    replyContent: null,
  },
  {
    title: "Rating seems off after a disconnect",
    content:
      "My opponent disconnected and I still lost rating points. Shouldn't an abandoned game count as a win?",
    status: "REPLIED" as const,
    replyContent:
      "Good catch — abandoned games now count as a win for the player who stayed once the reconnect timer runs out.",
  },
  {
    title: "Mobile app request",
    content:
      "Is there a mobile app in development? The web version works but a native app would be nicer on a phone.",
    status: "REPLIED" as const,
    replyContent:
      "We're currently focused on making the web app play well on phones. A native app may come later.",
  },
  {
    title: "Cannot delete account",
    content:
      "I'm trying to delete my account but the button seems to be disabled. How can I proceed with account deletion?",
    status: "PENDING" as const,
    replyContent: null,
  },
  {
    title: "Suggestion: Share custom piece sets",
    content:
      "It would be fun to publish a piece set I drew so friends can use it in their games too.",
    status: "PENDING" as const,
    replyContent: null,
  },
  {
    title: "Great support!",
    content:
      "Had an issue last week and it was resolved within hours. Really appreciate the quick response!",
    status: "REPLIED" as const,
    replyContent:
      "Thank you for the feedback! Don't hesitate to reach out if you need anything else.",
  },
  {
    title: "Traditional Chinese labels",
    content:
      "Could the piece labels and UI support Traditional Chinese (e.g. 帥/將 styles)?",
    status: "REPLIED" as const,
    replyContent:
      "Yes — traditional characters are on the roadmap together with the full language switch.",
  },
  {
    title: "Accessibility improvements needed",
    content:
      "Some buttons don't have proper aria labels and the pencil-gray text is a bit low-contrast for visually impaired users.",
    status: "PENDING" as const,
    replyContent: null,
  },
];

// Generate snapshots - 60% chance of having screenshots, 1-2 images when present
function generateSnapshots(feedbackIndex: number): string[] {
  // 60% of feedbacks have screenshots (bug reports typically have them)
  if (feedbackIndex % 5 >= 3) return [];

  const count = (feedbackIndex % 2) + 1; // 1-2 images based on index
  return Array.from(
    { length: count },
    (_, i) =>
      `https://picsum.photos/seed/feedback${feedbackIndex}-snap${i + 1}/1200/800`
  );
}

export async function seedFeedbacks(db: typeof DbType, userIds: string[]) {
  console.info("Seeding feedbacks...");

  // Only use non-admin users for feedback (skip first user which is admin)
  const regularUserIds = userIds.slice(1);
  if (regularUserIds.length === 0) {
    throw new Error("Cannot seed feedbacks without any non-admin users.");
  }

  const feedbackRecords = mockFeedbacks.map((feedback, index) => ({
    id: nanoid(),
    title: feedback.title,
    content: feedback.content,
    snapshots: generateSnapshots(index),
    status: feedback.status,
    replyContent: feedback.replyContent,
    repliedAt: feedback.replyContent ? new Date() : null,
    createdById:
      regularUserIds[Math.floor(Math.random() * regularUserIds.length)]!,
  }));

  await insertInBatches(db, feedbacks, feedbackRecords);

  console.info(`Seeded ${feedbackRecords.length} feedbacks`);

  return feedbackRecords;
}
