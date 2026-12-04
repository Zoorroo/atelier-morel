/** Brand tokens. Keep the hex values in sync with app/globals.css. */
export const theme = {
  bg: "#f3f0ea",
  ink: "#1d1d1b",
  muted: "#6d6a63",
  accent: "#b45f3c",
  accentText: "#9a4e30",
  line: "#d9d3c7",
  body: "#3b3934",
  plan: "#f7f5f0",
  badge: "#e0a12a",
} as const;

export function relativeLuminance(hex: string): number {
  const normalized = hex.replace("#", "");
  const value = Number.parseInt(normalized, 16);
  const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  const [red, green, blue] = channels;
  return 0.2126 * (red ?? 0) + 0.7152 * (green ?? 0) + 0.0722 * (blue ?? 0);
}

export function contrastRatio(foreground: string, background: string): number {
  const lighter = Math.max(relativeLuminance(foreground), relativeLuminance(background));
  const darker = Math.min(relativeLuminance(foreground), relativeLuminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}
