// Open a search on the student's chosen site. We never invent specific job listings.
export function jobSearchLink(site, title, location, type, mode) {
  const words = [title, type === "internship" ? "internship" : type === "entry-level" ? "entry level" : "",
    mode !== "all" ? (mode === "onsite" ? "on site" : mode) : ""].filter(Boolean).join(" ");
  const q = encodeURIComponent(words);
  const l = encodeURIComponent(location || "");
  switch (site) {
    case "indeed": return `https://www.indeed.com/jobs?q=${q}&l=${l}`;
    case "handshake": return `https://app.joinhandshake.com/job-search?query=${encodeURIComponent(title)}`;
    case "google": return `https://www.google.com/search?q=${encodeURIComponent(`${words} jobs ${location}`.trim())}`;
    default: return `https://www.linkedin.com/jobs/search/?keywords=${q}&location=${l}`;
  }
}

