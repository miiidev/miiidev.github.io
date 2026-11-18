import type { ReactNode } from "react";

export interface TimelineItem {
  id: string;
  year: string;
  title: string;
  organization?: string;
  description: string;
  tagline?: string; // Optional short caption shown under the sticky big year
  content?: ReactNode; // Optional extra React content (images, tags, links)
}
