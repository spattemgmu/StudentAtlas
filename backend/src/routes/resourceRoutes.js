import { Router } from "express";
import {
  listHandler,
  savedHandler,
  saveHandler,
  deleteHandler,
  aiStatusHandler,
  aiHandler,
  recommendationsHandler,
  lastSearchHandler,
  careerBookmarksHandler,
  saveCareerBookmarkHandler,
  deleteCareerBookmarkHandler,
} from "../controllers/resourceController.js";

const router = Router();
router.get("/", listHandler);
router.get("/saved", savedHandler);
router.post("/saved", saveHandler);
router.delete("/saved/:id", deleteHandler);
router.get("/ai/status", aiStatusHandler);
router.post("/ai/ask", aiHandler);
router.post("/ai/recommendations", recommendationsHandler);
router.get("/ai/recent", lastSearchHandler);
router.get("/ai/bookmarks", careerBookmarksHandler);
router.post("/ai/bookmarks", saveCareerBookmarkHandler);
router.delete("/ai/bookmarks/:id", deleteCareerBookmarkHandler);
export default router;
