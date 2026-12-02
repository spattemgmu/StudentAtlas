import { listCareerBookmarks, saveCareerBookmark, deleteCareerBookmark } from "../repositories/careerBookmarkRepository.js";

const allowedTypes = ["all", "internship", "entry-level"];
const allowedModes = ["all", "remote", "hybrid", "onsite"];
const trimmed = (x, n) => typeof x === "string" ? x.trim().slice(0, n) : "";

export function getBookmarks(userId) { return listCareerBookmarks(userId); }

export function addBookmark(userId, input) {
  const criteria = {
    role: trimmed(input?.role, 120), location: trimmed(input?.location, 120),
    type: trimmed(input?.type, 30) || "all", mode: trimmed(input?.mode, 30) || "all",
  };
  const match = {
    title: trimmed(input?.match?.title, 150),
    reason: trimmed(input?.match?.reason, 240),
    skill: trimmed(input?.match?.skill, 150),
  };
  if (!criteria.role || !match.title || !match.reason || !match.skill ||
      !allowedTypes.includes(criteria.type) || !allowedModes.includes(criteria.mode)) {
    throw Object.assign(new Error("Select a complete career match to save."), { status: 400 });
  }
  return saveCareerBookmark(userId, criteria, match);
}

export function removeBookmark(userId, rawId) {
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw Object.assign(new Error("Invalid saved career ID."), { status: 400 });
  }
  if (!deleteCareerBookmark(userId, id)) {
    throw Object.assign(new Error("Saved career not found."), { status: 404 });
  }
  return { message: "Career removed from Career Hub." };
}
