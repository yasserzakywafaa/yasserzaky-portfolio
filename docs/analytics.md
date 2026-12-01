# Google Analytics 4 and Search Console

## How it works
- **GA4** is loaded with Next's official `@next/third-parties/google` `<GoogleAnalytics>` in `src/app/layout.tsx`.
  - It runs **only on the production deployment** (`SITE.indexable`: `VERCEL_ENV=production`) and only when
    `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID` is set. Previews and local dev send nothing.
  - Page views, including client-side navigations, come from GA4 **enhanced measurement** (page changes based on
    browser history events). Keep it on in GA4 → Admin → Data streams → Enhanced measurement.
- **Consent (EU):** Google Consent Mode v2. Before gtag.js loads, an inline script sets ads signals to `denied`
  and `analytics_storage` to `denied` unless the visitor accepted earlier. The portfolio shows a small bar
  (`AnalyticsConsent.tsx`); the choice is kept in `localStorage` (`pf-analytics-consent`).
  - Until a visitor accepts, GA4 gets cookieless pings only. GA4 models those visits, so totals stay usable
    even when many visitors decline.
- **Search Console:** `metadata.verification.google` from `GOOGLE_SITE_VERIFICATION` (HTML-tag method), plus the
  existing `robots.txt` and `sitemap.xml`.

## Setup
1. **GA4:** analytics.google.com → Admin → Create property → Web data stream for `https://yasserzaky.com`.
   Copy the measurement id (`G-…`) into Vercel → Settings → Environment Variables →
   `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID` (Production), then redeploy (it is read at build time).
2. **Search Console**, either:
   - **Domain property (recommended):** add the TXT record Search Console shows to the DNS of `yasserzaky.com`.
     Covers `www`, `http` and `https`. No code or env needed.
   - **URL-prefix property:** choose "HTML tag", copy only the `content` value into `GOOGLE_SITE_VERIFICATION`
     (Production), redeploy, then click Verify.
3. In Search Console → Sitemaps, submit `https://yasserzaky.com/sitemap.xml`.
4. Optional: GA4 → Admin → Product links → Search Console links, to see search queries inside GA4.
