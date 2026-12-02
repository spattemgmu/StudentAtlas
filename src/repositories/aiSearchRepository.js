import db from "../database/db.js";

export function saveCareerSearch(userId, criteria, matches) {
  const result = db.prepare(`
    INSERT INTO ai_career_searches
      (user_id, role_query, location_query, employment_type, work_mode, recommendations_json)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(userId, criteria.role, criteria.location, criteria.type, criteria.mode,
    JSON.stringify(matches));
  return Number(result.lastInsertRowid);
}

export function getLastCareerSearch(userId) {
  const row = db.prepare(`
    SELECT id, role_query, location_query, employment_type, work_mode,
           recommendations_json, created_at
    FROM ai_career_searches WHERE user_id = ? ORDER BY id DESC LIMIT 1
  `).get(userId);
  if (!row) return null;
  return {
    id: row.id, role: row.role_query, location: row.location_query,
    type: row.employment_type, mode: row.work_mode,
    matches: JSON.parse(row.recommendations_json), createdAt: row.created_at,
  };
}
