import { DEFAULT_STATUS_COLORS, PLOT_STATUS_VAR, PLOT_STATUSES as PLOT_STATUS_STATUSES, type PlotStatusKey } from "./format";

export { DEFAULT_STATUS_COLORS };

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Relative luminance (WCAG) of a hex colour. */
function luminance(hex: string): number {
  let h = hex.slice(1);
  if (h.length === 3) h = h.replace(/./g, "$&$&");
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** White or navy text, whichever has the higher contrast on `bg`. */
export function readableText(bg: string): string {
  const L = luminance(bg);
  const navy = luminance("#06163a");
  return contrast(L, 1) >= contrast(L, navy) ? "#ffffff" : "#06163a";
}

/** `:root{...}` overrides for the plot status colour variables. Invalid colours fall back to defaults. */
export function statusColorCss(colors: Partial<Record<PlotStatusKey, string | null | undefined>>): string {
  const decls = PLOT_STATUS_STATUSES.map((s) => {
    const c = colors[s] && HEX.test(colors[s]!) ? colors[s]! : DEFAULT_STATUS_COLORS[s];
    return `${PLOT_STATUS_VAR[s]}:${c};${PLOT_STATUS_VAR[s]}-fg:${readableText(c)};`;
  });
  return `:root{${decls.join("")}}`;
}
