import { resumePdfResponse } from "@/src/lib/portfolio/resume/notionFiles";

/** Second resume PDF on the Notion page (e.g. plain / ATS version). `?download=1` forces a download. */
export const GET = (request: Request) => resumePdfResponse(request, 1);
