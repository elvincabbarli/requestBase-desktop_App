export type ThemeId = "github-dark" | "dracula" | "nord" | "one-dark";

export const THEMES: { id: ThemeId; name: string }[] = [
  { id: "github-dark", name: "GitHub Dark" },
  { id: "dracula", name: "Dracula" },
  { id: "nord", name: "Nord" },
  { id: "one-dark", name: "One Dark" },
];

export function isThemeId(value: string | null): value is ThemeId {
  return THEMES.some((theme) => theme.id === value);
}
