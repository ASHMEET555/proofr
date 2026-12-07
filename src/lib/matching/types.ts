import type { MatchFactor } from "./weights";

export type StartupRow = {
  id: string;
  name: string;
  website: string;
  industry: string;
  description: string;
  hqCity: string | null;
  hqRegion: string | null;
  hiringNote: string | null;
  tags: string[];
};

export type MatchChip = {
  factor: MatchFactor;
  label: string;
  detail: string;
};

export type RankedStartup = {
  startup: StartupRow;
  score: number;
  chips: MatchChip[];
};

export type DiscoverFilters = {
  query?: string;
  industry?: string;
  location?: string;
  hiringOnly?: boolean;
  minScore?: number;
};