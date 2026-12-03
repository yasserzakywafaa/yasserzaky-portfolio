# ISR, caching and failure handling

`getResume()` (server-only) reads Notion with `@notionhq/client`, validates with zod (`schema.ts`) and maps with
`mapResume()`. The raw read is kept in the Next data cache (`unstable_cache`, 60 s, tag `resume`, one entry shared
by the page and OG image), and the page is ISR with `revalidate = 60`: visitors get the cached page
from the edge, and the first visit after 60 s regenerates it in the background. 60 s is the revalidation interval, not a
publish deadline: the first request after it starts a background regeneration, and visitors see the edit only once
that regeneration succeeds.

- **Notion down during a regeneration**: the data cache returns the last good read (stale-if-error); if even that
  is missing, the render throws and Next keeps serving the last good page. Visitors never see an error.
- **Notion down at build** (no copy yet): the build does not fail; `/` is prerendered as a redirect to
  `/maintenance` (served by `src/proxy.ts` with `503` + `Retry-After: 120` + `noindex` + `no-store`) and
  regenerates from Notion on the first visit 60 s later.
- **Rate limit**: every Notion call in an instance goes through one limiter (`notionLimiter.ts`: burst 20, then
  3 requests/s, 4 in flight; a `rate_limited` answer pauses all calls for its Retry-After, then retries).
- **Timeouts**: 2.5 s per Notion call (one retry on timeout/5xx), one retry of the whole read on a transient
  error, 12 s ceiling overall. Concurrent reads in one instance share a single in-flight request.
- Favicons for rows without a Notion icon/cover are discovered inside the cached read; a row without any real
  logo shows no avatar.

Notion file proxies (`/avatar`, `/logo/<id>`, `/design-image/<id>/<lang>/<n>`, `/resume`, `/resume/plain`): Notion's signed file URLs expire
(~1 h), so the page never links them. It links `?v=<version>`, a short hash of the file's identity (Notion file path
without the signature, or the external/favicon URL). A request whose `v` matches is served
`public, max-age=31536000, immutable`; a change in Notion simply produces a new URL. Requests without `v` (or with a
stale one) get `s-maxage=60`. Behind the CDN, no image request calls Notion on its own:

- **File manifest** (`fileManifest.ts`, Vercel Runtime Cache): every file's URL + version + parsed expiry
  (`X-Amz-Date`/`X-Amz-Expires` or Notion's `expiry_time`). Re-written for free whenever the page's 60 s ISR
  refresh reads Notion. Never used past 50 min of issue (or 5 min before the earliest expiry); then ONE refresh
  runs (shared in-flight promise per instance + a short lock entry so other instances wait for it). The refresh
  is light: page + work/projects/design data sources + PDF blocks (~6 calls), not one call per image.
- **Bytes** (`assetCache.ts`, Runtime Cache, items < 1.4 MB): the processed image/PDF per file. A CDN miss with a
  known `v` is answered from it with no Notion or S3 call; if Notion or the image host fails, the last good bytes
  are served with `s-maxage=60`. Only with nothing stored does a proxy answer `503 no-store`.
