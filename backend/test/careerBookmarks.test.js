import test from "node:test";
import assert from "node:assert/strict";
import { createUser } from "../src/repositories/userRepository.js";
import { addBookmark, getBookmarks, removeBookmark } from "../src/services/careerBookmarkService.js";

const u1 = Number(createUser("Bookmarks One", `bookmark-one-${Date.now()}@example.test`, "test-hash"));
const u2 = Number(createUser("Bookmarks Two", `bookmark-two-${Date.now()}@example.test`, "test-hash"));
const sample = { role: "Data Analyst", location: "Fairfax, VA", type: "entry-level", mode: "hybrid",
  match: { title: "Junior Data Analyst", reason: "Works with datasets and reporting", skill: "SQL" } };

test("only explicitly saved careers appear for their owner, and duplicates are ignored", () => {
  assert.deepEqual(getBookmarks(u1), []);
  const first = addBookmark(u1, sample);
  const repeated = addBookmark(u1, sample);
  assert.equal(first.id, repeated.id);
  assert.equal(getBookmarks(u1).length, 1);
  assert.deepEqual(getBookmarks(u2), []);
  assert.equal(getBookmarks(u1)[0].title, "Junior Data Analyst");
});

test("cannot delete other user's bookmarked career", () => {
  const first = getBookmarks(u1)[0];
  assert.throws(() => removeBookmark(u2, first.id), /not found/);
  assert.equal(getBookmarks(u1).length, 1);
  assert.deepEqual(removeBookmark(u1, first.id), { message: "Career removed from Career Hub." });
  assert.equal(getBookmarks(u1).length, 0);
});

test("rejects incomplete or invalid bookmarks", () => {
  assert.throws(() => addBookmark(u1, { role:"Data Analyst", match: {title:""} }), /complete career match/);
});
