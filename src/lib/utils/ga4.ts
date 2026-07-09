import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";

export interface Ga4PageViewParams {
  page_path: string;
  page_title: string;
  page_location: string;
}

export type AnalyticsEventName =
  | "nav_click"
  | "cta_click"
  | "demo_ai_submit"
  | "theme_toggle"
  | "scroll_depth";

export type AnalyticsEventParams = Record<
  string,
  string | number | boolean | undefined
>;

type GtagEventParams = Record<string, string | number | boolean | undefined>;
type GtagCommand = "js" | "config" | "event";

declare global {
  interface Window {
    gtag?: (
      command: GtagCommand,
      targetOrEventName: string | Date,
      params?: GtagEventParams,
    ) => void;
  }
}

export const isGa4Enabled = (): boolean =>
  APP_CONSTANTS.IS_PROD && Boolean(APP_CONSTANTS.GOOGLE_ANALYTICS_ID);

export const trackGa4PageView = (params: Ga4PageViewParams): void => {
  if (!isGa4Enabled() || typeof window.gtag !== "function") return;

  window.gtag("event", "page_view", { ...params });
};

export const trackGa4Event = (
  eventName: string,
  params: GtagEventParams = {},
): void => {
  if (!isGa4Enabled() || typeof window.gtag !== "function") return;

  window.gtag("event", eventName, params);
};

export const trackEvent = (
  event: AnalyticsEventName,
  params: AnalyticsEventParams = {},
): void => {
  trackGa4Event(event, params);
};
