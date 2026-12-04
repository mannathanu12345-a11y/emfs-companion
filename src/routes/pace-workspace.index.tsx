import { createFileRoute } from "@tanstack/react-router";
import { PaceOverview } from "@/components/workspace/pace-overview";
import { headMeta } from "@/lib/curriculum/workspace-rules";

export const Route = createFileRoute("/pace-workspace/")({
  head: () =>
    headMeta(
      "Pace group overview",
      "See the current book, today’s reading status and recent group tasks.",
    ),
  component: PaceOverview,
});
