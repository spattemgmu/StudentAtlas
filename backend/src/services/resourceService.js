import { getProfile } from "../repositories/profileRepository.js";
import {
  searchResources,
  getSavedResources,
  saveResource,
  removeSavedResource,
} from "../repositories/resourceRepository.js";

const allowedTypes = ["all", "internship", "entry-level"];
const allowedModes = ["all", "remote", "hybrid", "onsite"];

function safeText(value, max = 120) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function listResources(userId, query) {
  const type = safeText(query.type, 30) || "all";
  const mode = safeText(query.mode, 30) || "all";
  if (!allowedTypes.includes(type) || !allowedModes.includes(mode)) {
    const error = new Error("Please choose a valid search filter.");
    error.status = 400;
    throw error;
  }
  const role = safeText(query.role);
  const results = searchResources(userId, {
    resourceQuery: safeText(query.resourceQuery),
    role,
    location: safeText(query.location),
    type, mode,
  });
  // Rank the database career paths using the user's search and optional
  // academic profile, without pretending the ranking came from AI.
  const profile = getProfile(userId) || {};
  const text = [role, profile.degree || "", profile.skills || "", profile.interests || ""].join(" ").toLowerCase();
  const words = [...new Set((text.match(/[a-z0-9+#]{3,}/g) || []))].filter(word =>
    !["intern", "internship", "entry", "level", "role", "job", "work", "with", "looking", "for", "and"].includes(word)
  );
  for (const result of results) {
    const matchText = `${result.name} ${result.tags} ${result.summary}`.toLowerCase();
    result.matchScore = result.category === "Career path"
      ? words.reduce((score, word) => score + (matchText.includes(word) ? 1 : 0) + (result.name.toLowerCase().includes(word) ? 2 : 0), 0)
        + (role && result.name.toLowerCase().includes(role.toLowerCase()) ? 6 : 0)
      : 0;
  }
  return results.sort((a, b) => {
    const aPath = a.category === "Career path";
    const bPath = b.category === "Career path";
    if (aPath !== bPath) return aPath ? -1 : 1;
    if (aPath) return b.matchScore - a.matchScore || a.name.localeCompare(b.name);
    return a.name.localeCompare(b.name);
  });
}

export { getSavedResources, saveResource, removeSavedResource };
