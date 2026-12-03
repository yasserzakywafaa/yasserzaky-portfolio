/** Scrolls back to the top; the CSS `scroll-behavior` decides whether it animates (off for reduced motion). */
export const scrollToTop = (): void => {
  window.scrollTo({ top: 0, behavior: "auto" });
};
