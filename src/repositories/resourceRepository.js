import db from "../database/db.js";

// Only approved source URLs from the database are offered to students.
function makeUrl(template, websiteUrl, role, location) {
  if (!template || !role.trim()) return websiteUrl;
  const url = template
    .replaceAll("{role}", encodeURIComponent(role.trim()))
    .replaceAll("{location}", encodeURIComponent(location.trim()));
  try {
    const parsed = new URL(url);
    return ["https:", "http:"].includes(parsed.protocol) ? parsed.toString() : websiteUrl;
  } catch {
    return websiteUrl;
  }
}

function toClient(row, role, location) {
  return {
    id: row.id,
    name: row.name,
    summary: row.summary,
    category: row.category,
    employmentTypes: row.employment_types.split(","),
    workModes: row.work_modes.split(","),
    websiteUrl: row.website_url,
    openUrl: makeUrl(row.search_url_template, row.website_url, row.category === "Career path" ? row.name : role, location),
    tags: row.tags,
    saved: Boolean(row.saved),
  };
}

// Search the SQLite catalog by text plus two independent UX filters.
export function searchResources(userId, { resourceQuery = "", type = "all", mode = "all", role = "", location = "" } = {}) {
  const match = `%${resourceQuery.trim().toLowerCase()}%`;
  const rows = db.prepare(`
    SELECT r.*, CASE WHEN s.id IS NULL THEN 0 ELSE 1 END AS saved
    FROM resource_catalog r
    LEFT JOIN saved_resources s
      ON s.resource_id = r.id AND s.user_id = ?
    WHERE r.category != 'Career path'
      AND (LOWER(r.name || ' ' || r.summary || ' ' || r.category || ' ' || r.tags) LIKE ?)
      AND (? = 'all' OR INSTR(',' || r.employment_types || ',', ',' || ? || ',') > 0)
      AND (? = 'all' OR INSTR(',' || r.work_modes || ',', ',' || ? || ',') > 0)
    ORDER BY r.name
  `).all(userId, match, type, type, mode, mode);
  return rows.map(row => toClient(row, role, location));
}

export function getSavedResources(userId) {
  const rows = db.prepare(`
    SELECT r.*, 1 AS saved
    FROM saved_resources s
    JOIN resource_catalog r ON r.id = s.resource_id
    WHERE s.user_id = ? AND r.category != 'Career path'
    ORDER BY s.saved_at DESC, s.id DESC
  `).all(userId);
  return rows.map(row => toClient(row, "", ""));
}

export function saveResource(userId, resourceId) {
  const exists = db.prepare("SELECT 1 FROM resource_catalog WHERE id = ?").get(resourceId);
  if (!exists) return false;
  db.prepare("INSERT OR IGNORE INTO saved_resources (user_id, resource_id) VALUES (?, ?)")
    .run(userId, resourceId);
  return true;
}

export function removeSavedResource(userId, resourceId) {
  const result = db.prepare("DELETE FROM saved_resources WHERE user_id = ? AND resource_id = ?")
    .run(userId, resourceId);
  return result.changes > 0;
}
