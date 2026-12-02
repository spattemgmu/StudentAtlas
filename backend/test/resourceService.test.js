import test from "node:test";
import assert from "node:assert/strict";
import { createUser } from "../src/repositories/userRepository.js";
import { listResources, getSavedResources, saveResource, removeSavedResource } from "../src/services/resourceService.js";
import { askResourceAI, isAIConfigured } from "../src/services/resourceAIService.js";

const user1 = Number(createUser("Resources One", `resources-one-${Date.now()}@example.test`, "test-hash"));
const user2 = Number(createUser("Resources Two", `resources-two-${Date.now()}@example.test`, "test-hash"));

test("Database directory returns real sites without fake career paths", () => {
  const results = listResources(user1, { resourceQuery: "LinkedIn" });
  assert.equal(results.length, 1);
  assert.equal(results[0].name, "LinkedIn Jobs");
  assert.equal(listResources(user1, {}).some(x => x.category === "Career path"), false);
});

test("Independent type and location-mode filters work", () => {
  const results = listResources(user1, { type: "entry-level", mode: "remote" });
  assert.ok(results.some(x => x.name === "Wellfound"));
  assert.ok(!results.some(x => x.name === "Mason Career Services"));
  assert.ok(results.every(x => x.employmentTypes.includes("entry-level") && x.workModes.includes("remote")));
  assert.throws(() => listResources(user1, { type: "wrong" }), {status: 400});
});

test("Dynamic job-board links use student query", () => {
  const [r] = listResources(user1, { resourceQuery: "Indeed", role: "Marketing Intern", location: "Fairfax, VA" });
  assert.match(r.openUrl, /Marketing%20Intern/);
  assert.match(r.openUrl, /Fairfax%2C%20VA/);
});

test("Resource saves are user-specific and duplicate-proof", () => {
  const [r] = listResources(user1, { resourceQuery: "Indeed" });
  assert.equal(saveResource(user1,r.id),true);
  assert.equal(saveResource(user1,r.id),true);
  assert.equal(getSavedResources(user1).length,1);
  assert.equal(getSavedResources(user2).length,0);
  assert.equal(removeSavedResource(user2,r.id),false);
  assert.equal(removeSavedResource(user1,r.id),true);
});

test("Missing resource cannot be saved", () => {
  assert.equal(saveResource(user1,9999999),false);
});

test("No API credentials results in a clear 503, never fake advice",async()=>{
  const keys=["PATRIOT_AI_API_URL","PATRIOT_AI_API_KEY","PATRIOT_AI_MODEL"];
  const old=keys.map(k=>process.env[k]);
  keys.forEach(k=>delete process.env[k]);
  try{assert.equal(isAIConfigured(),false);await assert.rejects(askResourceAI(user1,{question:"How can I prepare for an analyst interview?",role:"Data Analyst Intern"}),{status:503});}
  finally{keys.forEach((k,i)=>old[i]===undefined?delete process.env[k]:process.env[k]=old[i]);}
});
