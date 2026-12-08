/**
 * Tactical Telemetry dark-only theme store.
 * Preserves `theme.dark` and `theme.hue` exports for downstream consumers (e.g. Comments.svelte).
 */
class ThemeStore {
  readonly dark = true;
  readonly hue = 0;
}

export const theme = new ThemeStore();

if (typeof document !== "undefined") {
  document.documentElement.classList.add("dark");
}
