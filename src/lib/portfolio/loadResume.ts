import "server-only";

import { redirect, unstable_rethrow } from "next/navigation";

import { isBuildPhase } from "./buildPhase";
import { getResume } from "./resume/getResume";

/**
 * Resume for a portfolio page (ISR). At build, a failed Notion read prerenders a redirect to
 * /maintenance (the page regenerates from Notion 60 s later); at runtime it throws so Next keeps
 * serving the last good page.
 */
export const loadResume = async () => {
  try {
    return await getResume();
  } catch (error) {
    unstable_rethrow(error); // Next's own control-flow errors
    if (isBuildPhase()) redirect("/maintenance");
    throw error; // runtime: keep the last good page
  }
};
