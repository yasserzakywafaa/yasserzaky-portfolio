import { resumePdfResponse } from "@/src/lib/portfolio/resume/notionFiles";

/** First resume PDF on the Notion page. `?download=1` forces a download. */
export const GET = (request: Request) => resumePdfResponse(request, 0);
