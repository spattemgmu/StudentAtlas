import test from "node:test";
import assert from "node:assert/strict";
import { jobSearchLink } from "./jobSearchLinks.js";

test("LinkedIn searches for the role and location", () => {
  const url = new URL(jobSearchLink("linkedin", "Data Analyst", "Fairfax, VA", "entry-level", "remote"));
  assert.equal(url.hostname, "www.linkedin.com");
  assert.match(url.searchParams.get("keywords"), /Data Analyst entry level remote/);
  assert.equal(url.searchParams.get("location"), "Fairfax, VA");
});
test("Indeed search uses its q and l parameters", () => {
  const url = new URL(jobSearchLink("indeed", "Data Analyst", "Fairfax, VA", "internship", "hybrid"));
  assert.equal(url.hostname, "www.indeed.com");
  assert.equal(url.searchParams.get("q"), "Data Analyst internship hybrid");
  assert.equal(url.searchParams.get("l"), "Fairfax, VA");
});
test("Handshake direct search URL includes exact job title", () => {
  const url = new URL(jobSearchLink("handshake", "Data Analyst", "Fairfax", "all", "all"));
  assert.equal(url.hostname, "app.joinhandshake.com");
  assert.equal(url.pathname, "/job-search");
  assert.equal(url.searchParams.get("query"), "Data Analyst");
});
test("Google search includes role and location", () => {
  const url = new URL(jobSearchLink("google", "Data Analyst", "Fairfax", "entry-level", "all"));
  assert.equal(url.hostname, "www.google.com");
  assert.match(url.searchParams.get("q"), /Data Analyst entry level jobs Fairfax/);
});
