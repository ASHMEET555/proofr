export function parseRobots(text: string, userAgent = "*"): { disallowed: string[] } {
  const disallowed: string[] = [];
  let active = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.split("#")[0].trim();
    if (!line) continue;
    const idx = line.indexOf(":");
    if (idx < 0) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim();
    if (key === "user-agent") active = value === "*" || value.toLowerCase() === userAgent.toLowerCase();
    else if (active && key === "disallow" && value) disallowed.push(value);
  }
  return { disallowed };
}

export function robotsAllows(robotsText: string, url: string): boolean {
  try {
    const path = new URL(url).pathname;
    return !parseRobots(robotsText).disallowed.some((rule) => {
      const pattern = rule.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
      return new RegExp(`^${pattern}`).test(path);
    });
  } catch { return false; }
}
