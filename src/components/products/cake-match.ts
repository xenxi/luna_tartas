export function matchCake(
  themes: { label: string; minor: number }[],
  words: string[],
  base: string,
  limitMinor: number,
) {
  // A single theme must satisfy both the query and the budget.
  const designWords = words.filter((word) => !base.includes(word));
  return themes.findIndex(
    ({ label, minor }) =>
      (!limitMinor || (minor > 0 && minor <= limitMinor)) &&
      designWords.every((word) => label.includes(word)),
  );
}
