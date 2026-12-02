import { getBookmarks, addBookmark, removeBookmark } from "../services/careerBookmarkService.js";
import {
  listResources,
  getSavedResources,
  saveResource,
  removeSavedResource,
} from "../services/resourceService.js";
import { askResourceAI, generateCareerMatches, getLastCareerSearch, isAIConfigured } from "../services/resourceAIService.js";

const failure = (res, error) => res.status(error.status || 500).json({
  error: error.status ? error.message : "Something went wrong with Search Resources.",
});

export function listHandler(req, res) {
  try { return res.json(listResources(req.userId, req.query)); }
  catch (error) { console.error(error); return failure(res, error); }
}

export function savedHandler(req, res) {
  try { return res.json(getSavedResources(req.userId)); }
  catch (error) { console.error(error); return failure(res, error); }
}

export function saveHandler(req, res) {
  const id = req.body?.resourceId;
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "Choose a valid resource." });
  }
  try {
    if (!saveResource(req.userId, id)) {
      return res.status(404).json({ error: "Resource not found." });
    }
    return res.status(201).json({ message: "Resource saved.", resourceId: id });
  } catch (error) { console.error(error); return failure(res, error); }
}

export function deleteHandler(req, res) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: "Invalid resource ID." });
  }
  try {
    if (!removeSavedResource(req.userId, id)) {
      return res.status(404).json({ error: "Saved resource not found." });
    }
    return res.json({ message: "Saved resource removed." });
  } catch (error) { console.error(error); return failure(res, error); }
}

export const aiStatusHandler = (_req, res) => res.json({ configured: isAIConfigured() });

export async function aiHandler(req, res) {
  try { return res.json(await askResourceAI(req.userId, req.body)); }
  catch (error) { if (!error.status) console.error(error); return failure(res, error); }
}

export async function recommendationsHandler(req, res) {
  try { return res.json(await generateCareerMatches(req.userId, req.body)); }
  catch (error) { if (!error.status) console.error(error); return failure(res, error); }
}

export function lastSearchHandler(req, res) {
  try { return res.json(getLastCareerSearch(req.userId)); }
  catch (error) { console.error(error); return failure(res, error); }
}


export function careerBookmarksHandler(req, res) {
  try { return res.json(getBookmarks(req.userId)); }
  catch (error) { console.error(error); return failure(res, error); }
}

export function saveCareerBookmarkHandler(req, res) {
  try { return res.status(201).json(addBookmark(req.userId, req.body)); }
  catch (error) { return failure(res, error); }
}

export function deleteCareerBookmarkHandler(req, res) {
  try { return res.json(removeBookmark(req.userId, req.params.id)); }
  catch (error) { return failure(res, error); }
}
