// Only the introductory block contains the public contact links.
export function parseResumeHeader(source) {
  const [intro] = source.split(/^##\s/m);
  const name = intro.match(/^#\s+(.+)$/m)?.[1].trim() ?? "";
  const identity = intro.split(/\r?\n/).find((line) => /^[^#\s-]/.test(line));
  const links = Array.from(intro.matchAll(/\]\((https?:\/\/[^)]+|mailto:[^)]+)\)/g), (match) => match[1]);
  const websites = links.filter((link) => link.startsWith("http"));
  return {
    name,
    identity,
    email: links.find((link) => link.startsWith("mailto:"))?.slice(7),
    github: websites.find((link) => new URL(link).hostname === "github.com"),
    website: websites.find((link) => new URL(link).hostname !== "github.com")?.replace(/\/+$/, ""),
  };
}

export const resumePdf = "/resume/qiao-yushuai.pdf";
