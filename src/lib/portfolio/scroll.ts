/** Smooth-scrolls the window back to the top (the CSS `scroll-behavior` covers `#id` links). */
export const scrollToTop = (): void => {
  window.scrollTo({ top: 0, behavior: "smooth" });
};
