/**
 * Custom GA4 events (e.g. the theme toggle). Page views come from GA4's enhanced measurement, so only
 * explicit interactions are sent from here. No-op unless NEXT_PUBLIC_ENV is "production" and a
 * measurement id is set, or while gtag.js has not loaded.
 */
export type AnalyticsEventName = "theme_toggle";

export type AnalyticsEventParams = Record<string, string | number | boolean | undefined>;

type Gtag = (command: "event", eventName: string, params: AnalyticsEventParams) => void;

const trackingEnabled =
  process.env.NEXT_PUBLIC_ENV === "production" && Boolean(process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID);

export const trackEvent = (event: AnalyticsEventName, params: AnalyticsEventParams = {}): void => {
  if (!trackingEnabled || typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  if (typeof gtag !== "function") return;
  gtag("event", event, params);
};
