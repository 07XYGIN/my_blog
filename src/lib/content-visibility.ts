const visibilityPattern = /^IS_SHOW\s*(?::|=)\s*(TRUE|FALSE)\s*;?\s*$/i;
const bodyVisibilityPattern = /^IS_SHOW\s*(?::|=)\s*(TRUE|FALSE)\s*;?\s*(?:\r?\n|$)/i;

export function isVisibilityLine(line: string) {
  return visibilityPattern.test(line);
}

export function parseContentVisibility(frontmatter: string, source: string) {
  const frontmatterVisibility = frontmatter
    .split(/\r?\n/)
    .find((line) => isVisibilityLine(line))
    ?.match(visibilityPattern)?.[1];
  const trimmedSource = source.trim();
  const bodyVisibility = trimmedSource.match(bodyVisibilityPattern)?.[1];

  return {
    isShown: (frontmatterVisibility ?? bodyVisibility)?.toUpperCase() !== "FALSE",
    source: trimmedSource.replace(bodyVisibilityPattern, "").trim(),
  };
}
