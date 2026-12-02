import db from "../database/db.js";

const mapRow = row => ({
  id: row.id,
  title: row.title,
  reason: row.reason,
  skill: row.skill,
  role: row.role_query,
  location: row.location_query,
  type: row.employment_type,
  mode: row.work_mode,
  savedAt: row.saved_at,
});

export function listCareerBookmarks(userId) {
  return db.prepare(`SELECT * FROM saved_career_matches WHERE user_id = ? ORDER BY id DESC`)
    .all(userId).map(mapRow);
}

export function saveCareerBookmark(userId, criteria, match) {
  db.prepare(`INSERT OR IGNORE INTO saved_career_matches
    (user_id, title, reason, skill, role_query, location_query, employment_type, work_mode)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(userId, match.title, match.reason, match.skill,
      criteria.role, criteria.location, criteria.type, criteria.mode);
  const row = db.prepare(`SELECT * FROM saved_career_matches
    WHERE user_id = ? AND title = ? AND role_query = ? AND location_query = ?`)
    .get(userId, match.title, criteria.role, criteria.location);
  return mapRow(row);
}

export function deleteCareerBookmark(userId, bookmarkId) {
  return db.prepare("DELETE FROM saved_career_matches WHERE id = ? AND user_id = ?")
    .run(bookmarkId, userId).changes > 0;
}
