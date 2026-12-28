type TokenGroups = Record<string, Record<string, string>>;

const kebabCase = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/** Turns `{ color: { textMuted: "#46536a" } }` into `{ "--color-text-muted": "#46536a" }`. */
export function cssVariables(groups: TokenGroups): Record<`--${string}`, string> {
  return Object.fromEntries(
    Object.entries(groups).flatMap(([group, tokens]) =>
      Object.entries(tokens).map(([name, value]) => [`--${group}-${kebabCase(name)}`, value]),
    ),
  );
}
