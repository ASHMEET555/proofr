import type { StartupRecord } from "../founders/types";
import type { StartupRow } from "./types";

export function startupRowFromRecord(startup: StartupRecord): StartupRow {
  return {
    id: startup.id,
    name: startup.name,
    website: startup.website,
    industry: startup.industry,
    description: startup.description,
    hqCity: startup.hqCity,
    hqRegion: startup.hqRegion,
    hiringNote: startup.hiringNote,
    tags: startup.tags,
  };
}