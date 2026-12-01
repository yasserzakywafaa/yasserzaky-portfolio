/** Browser-safe analytics constants, shared by the root layout's inline script and the consent bar. */

/** localStorage key holding the visitor's analytics choice: "granted" or "denied". */
export const ANALYTICS_CONSENT_KEY = "pf-analytics-consent";

export type AnalyticsConsent = "granted" | "denied";

/**
 * Google Consent Mode v2 defaults, run before gtag.js loads. Ads signals are always off. Analytics
 * cookies stay off until the visitor accepts; until then GA4 gets cookieless pings only.
 */
export const consentDefaultScript = `
window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
var c = null;
try { c = window.localStorage.getItem(${JSON.stringify(ANALYTICS_CONSENT_KEY)}); } catch (e) {}
window.gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: c === 'granted' ? 'granted' : 'denied',
  wait_for_update: 500
});
`;
