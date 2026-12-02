import test from "node:test";
import assert from "node:assert/strict";
import { createUser } from "../src/repositories/userRepository.js";
import { generateCareerMatches, getLastCareerSearch } from "../src/services/resourceAIService.js";

const u1=Number(createUser("AI One", `ai-one-${Date.now()}@example.test`, "test-hash"));
const u2=Number(createUser("AI Two", `ai-two-${Date.now()}@example.test`, "test-hash"));

test("Real provider output yields 3 career cards without automatic saving",async()=>{
  const keys=["PATRIOT_AI_API_URL","PATRIOT_AI_API_KEY","PATRIOT_AI_MODEL"];
  const old=keys.map(k=>process.env[k]);
  const savedFetch=globalThis.fetch;
  process.env.PATRIOT_AI_API_URL="https://university-course.example/chat/completions";
  process.env.PATRIOT_AI_API_KEY="test-key";
  process.env.PATRIOT_AI_MODEL="test-model";
  let sent;
  globalThis.fetch=async (_url, options)=>{
    sent=JSON.parse(options.body);
    return {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({matches:[
      {title:"Security Analyst Intern",reason:"Relevant to your target goal",skill:"Networking"},
      {title:"SOC Intern",reason:"Good experience with security operations",skill:"SIEM"},
      {title:"IT Security Intern",reason:"Introduces security fundamentals",skill:"Linux"},
    ]})}}]})};
  };
  try{
    const result=await generateCareerMatches(u1,{role:"Cybersecurity Internship",location:"Fairfax",type:"internship",mode:"hybrid"});
    assert.equal(result.matches.length,3);assert.equal(result.generatedBy,"AI");
    assert.equal(result.saved, false);
    assert.equal(getLastCareerSearch(u1),null);
    assert.equal(getLastCareerSearch(u2),null);
    assert.match(sent.messages[1].content,/Cybersecurity Internship/);
    assert.doesNotMatch(sent.messages[1].content,/date_of_birth|password_hash|email/i);
  }finally{globalThis.fetch=savedFetch;keys.forEach((k,i)=>old[i]===undefined?delete process.env[k]:process.env[k]=old[i]);}
});
