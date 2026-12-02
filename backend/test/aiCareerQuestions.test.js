import test from "node:test";
import assert from "node:assert/strict";
import { createUser } from "../src/repositories/userRepository.js";
import { askResourceAI, generateCareerMatches, getLastCareerSearch } from "../src/services/resourceAIService.js";

const userId = Number(createUser("AI Career QA", `ai-career-qa-${Date.now()}@example.test`, "hash-for-tests"));

async function withProviderMock(handler, run) {
  const keys = ["PATRIOT_AI_API_URL", "PATRIOT_AI_API_KEY", "PATRIOT_AI_MODEL"];
  const old = keys.map(key => process.env[key]);
  const fetchBefore = globalThis.fetch;
  process.env.PATRIOT_AI_API_URL = "https://fake.test/chat/completions";
  process.env.PATRIOT_AI_API_KEY = "test-only";
  process.env.PATRIOT_AI_MODEL = "test-model";
  globalThis.fetch = handler;
  try { await run(); }
  finally {
    globalThis.fetch = fetchBefore;
    keys.forEach((key, i) => old[i] === undefined ? delete process.env[key] : process.env[key] = old[i]);
  }
}

function aiResponse(content) {
  return { ok: true, json: async () => ({ choices: [{ message: { content } }] }) };
}

test("Off-topic jobs are retried and the accepted result follows the requested career", async () => {
  const prompts = [];
  const irrelevant = JSON.stringify({ matches: [
    { title: "Junior Software Engineer", reason: "CS major", skill: "Java" },
    { title: "Backend Developer", reason: "CS major", skill: "API" },
    { title: "Cybersecurity Analyst", reason: "CS major", skill: "Networks" },
  ] });
  const relevant = JSON.stringify({ matches: [
    { title: "Junior Data Analyst", reason: "Data analysis", skill: "SQL" },
    { title: "Reporting Analyst", reason: "Business reporting", skill: "Excel" },
    { title: "Business Intelligence Analyst", reason: "Data dashboards", skill: "Power BI" },
  ] });
  await withProviderMock(async (_url, options) => {
    prompts.push(JSON.parse(options.body).messages[1].content);
    return aiResponse(prompts.length === 1 ? irrelevant : relevant);
  }, async () => {
    const result = await generateCareerMatches(userId, {
      role: "Data Analyst", location: "Fairfax, VA", type: "entry-level", mode: "onsite",
    });
    assert.equal(prompts.length, 2, "off-topic jobs should trigger one retry");
    assert.match(prompts[0], /PRIMARY search is "Data Analyst"/);
    assert.deepEqual(result.matches.map(x => x.title), ["Junior Data Analyst", "Reporting Analyst", "Business Intelligence Analyst"]);
    assert.equal(result.saved, false);
    assert.equal(getLastCareerSearch(userId), null);
  });
});

test("Completely unrelated AI output is rejected and not saved", async () => {
  const before = getLastCareerSearch(userId)?.id;
  const irrelevant = JSON.stringify({ matches: [
    { title: "Frontend Engineer", reason: "Programming", skill: "React" },
    { title: "Backend Developer", reason: "APIs", skill: "Node" },
    { title: "Security Engineer", reason: "Networks", skill: "Linux" },
  ] });
  let calls = 0;
  await withProviderMock(async () => { calls++; return aiResponse(irrelevant); }, async () => {
    await assert.rejects(generateCareerMatches(userId, { role: "Nursing", type: "all", mode: "all" }), /did not match your career search/);
    assert.equal(calls, 2);
    assert.equal(getLastCareerSearch(userId)?.id, before);
  });
});

test("Different typed questions are sent to AI as different questions", async () => {
  const sent = [];
  await withProviderMock(async (_url, options) => {
    const text = JSON.parse(options.body).messages[1].content;
    sent.push(text);
    return aiResponse(`Reply ${sent.length}`);
  }, async () => {
    const a = await askResourceAI(userId, { role: "Data Analyst", question: "How do I prepare for an interview?" });
    const b = await askResourceAI(userId, { role: "Data Analyst", question: "What SQL skills should I learn next?" });
    assert.equal(a.answer, "Reply 1");
    assert.equal(b.answer, "Reply 2");
    assert.match(sent[0], /prepare for an interview/);
    assert.match(sent[1], /SQL skills/);
    await assert.rejects(askResourceAI(userId, { role: "Data Analyst", question: "hi" }), { status: 400 });
  });
});
