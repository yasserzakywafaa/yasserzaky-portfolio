import { PHASE_PRODUCTION_BUILD } from "next/constants";

/**
 * True while `next build` prerenders pages. Notion failing then must not fail the build (and there is no
 * previous copy to keep yet), so callers fall back; at runtime they throw instead, which makes Next keep
 * serving the last good ISR copy.
 */
export const isBuildPhase = () => process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD;
