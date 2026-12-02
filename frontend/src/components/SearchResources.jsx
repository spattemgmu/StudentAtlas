import { useEffect, useState } from "react";
import "./SearchResources.css";
import { jobSearchLink } from "./jobSearchLinks.js";

const startingSearch = { role: "", location: "", type: "all", mode: "all" };
const jobSites = [
  { id: "linkedin", name: "LinkedIn" },
  { id: "indeed", name: "Indeed" },
  { id: "handshake", name: "Handshake" },
  { id: "google", name: "Google Jobs" },
];

async function request(url, options) {
  const response = await fetch(url, { credentials: "include", ...options });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error || `Request failed (${response.status})`);
  return data;
}


export default function SearchResources({ onOpenCareerHub }) {
  const [search, setSearch] = useState(startingSearch);
  const [directoryQuery, setDirectoryQuery] = useState("");
  const [resources, setResources] = useState([]);
  const [matches, setMatches] = useState(null);
  const [aiConfigured, setAIConfigured] = useState(false);
  const [aiQuestion, setAIQuestion] = useState("");
  const [aiAnswer, setAIAnswer] = useState(null);
  const [chosenSites, setChosenSites] = useState({});
  const [savedCards, setSavedCards] = useState({});
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function change(field, value) { setSearch(old => ({ ...old, [field]: value })); }
  function chooseSite(index, value) { setChosenSites(old => ({ ...old, [index]: value })); }

  async function loadDirectory(criteria = startingSearch, q = "") {
    const params = new URLSearchParams({ ...criteria, resourceQuery: q });
    const items = await request(`/api/resources?${params.toString()}`);
    setResources(items.filter(item => item.category !== "Career path"));
  }

  useEffect(() => {
    loadDirectory().catch(e => setError(e.message));
    request("/api/resources/ai/status")
      .then(data => setAIConfigured(Boolean(data.configured)))
      .catch(() => setAIConfigured(false));
  }, []);

  async function generate(event) {
    event.preventDefault();
    if (!search.role.trim()) {
      setError("Enter a career interest or job title before searching.");
      return;
    }
    setBusy("matches"); setError(""); setNotice(""); setAIAnswer(null);
    try {
      const data = await request("/api/resources/ai/recommendations", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(search),
      });
      setMatches(data);
      setChosenSites({});
      setSavedCards({});
      setNotice("");
    } catch (e) { setError(e.message); }
    finally { setBusy(""); }
  }

  async function saveMatch(index, item) {
    setBusy(`save-${index}`); setError(""); setNotice("");
    try {
      const saved = await request("/api/resources/ai/bookmarks", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: matches.role, location: matches.location,
          type: matches.type, mode: matches.mode, match: item }),
      });
      setSavedCards(old => ({ ...old, [index]: saved.id }));
      setNotice(`Saved ${item.title} to Career Hub.`);
    } catch (e) { setError(e.message); }
    finally { setBusy(""); }
  }

  async function ask(event) {
    event.preventDefault();
    const question = aiQuestion.trim();
    if (question.length < 8) {
      setError("Enter a career-related question of at least 8 characters.");
      return;
    }
    setBusy("ask"); setError(""); setNotice(""); setAIAnswer(null);
    try {
      const data = await request("/api/resources/ai/ask", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...search, question }),
      });
      setAIAnswer({ question, answer: data.answer });
    } catch (e) { setError(e.message); }
    finally { setBusy(""); }
  }

  async function filterDirectory(event) {
    event.preventDefault(); setError("");
    try { await loadDirectory(search, directoryQuery); }
    catch (e) { setError(e.message); }
  }

  return (
    <section className="sr-page">
      <div className="sr-topline">
        <div><h1>Search Resources</h1><p>Explore careers and find job opportunities.</p></div>
      </div>
      <div className="sr-hero">
        <div><h2>Find your next opportunity.</h2><p>Explore career paths matched to your search and experience.</p></div>
      </div>

      <form className="sr-panel" onSubmit={generate}>
        <h2>Your career search</h2>
        <div className="sr-form-grid">
          <label>Career interest or job title
            <input required value={search.role} onChange={e => change("role", e.target.value)} placeholder="e.g. Data Analyst" maxLength={120}/>
          </label>
          <label>Preferred location
            <input value={search.location} onChange={e => change("location", e.target.value)} placeholder="e.g. Fairfax, VA" maxLength={120}/>
          </label>
          <label>Employment type
            <select value={search.type} onChange={e => change("type", e.target.value)}><option value="all">All types</option><option value="internship">Internships</option><option value="entry-level">Entry-level</option></select>
          </label>
          <label>Work arrangement
            <select value={search.mode} onChange={e => change("mode", e.target.value)}><option value="all">Any arrangement</option><option value="remote">Remote</option><option value="hybrid">Hybrid</option><option value="onsite">On-site</option></select>
          </label>
        </div>
        <button type="submit" className="sr-green" disabled={!aiConfigured || Boolean(busy)}>
          {busy === "matches" ? "Finding career matches..." : "Find 3 career matches with AI"}
        </button>
        {!aiConfigured && <p className="sr-info">The AI feature needs a working API configuration on the backend.</p>}
      </form>

      {error && <p role="alert" className="sr-error">{error}</p>}
      {notice && <p role="status" className="sr-success">{notice}</p>}

      <div className="sr-section-head">
        <div><h2>AI career matches</h2><p>Career recommendations tailored to your search.</p></div>
      </div>
      {matches?.matches?.length ? (
        <>
          <p className="sr-saved-search">Results for <strong>{matches.role}</strong>{matches.location ? ` · ${matches.location}` : ""}.</p>
          <div className="sr-match-grid">
            {matches.matches.map((item, i) => {
              const site = chosenSites[i] || "linkedin";
              return <article className="sr-match" key={`${matches.id}-${i}`}>
                <span className="sr-step">Career match {i + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.reason}</p>
                <details className="sr-next-steps">
                  <summary>Show next steps</summary>
                  <p><strong>Skill to practice:</strong> {item.skill}</p>
                </details>
                <div className="sr-save-bar">
                  <button type="button" className="sr-pink" onClick={() => saveMatch(i, item)} disabled={Boolean(savedCards[i]) || Boolean(busy)}>
                    {savedCards[i] ? "Saved to Career Hub" : busy === `save-${i}` ? "Saving..." : "Save career"}
                  </button>
                </div>
                <div className="sr-match-actions">
                  <label htmlFor={`sr-site-${i}`}>Search on</label>
                  <select id={`sr-site-${i}`} value={site} onChange={e => chooseSite(i, e.target.value)}>
                    {jobSites.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                  <a href={jobSearchLink(site, item.title, matches.location, matches.type, matches.mode)} target="_blank" rel="noopener noreferrer">
                    Open job search
                  </a>
                </div>
              </article>;
            })}
          </div>
        </>
      ) : <div className="sr-empty">Career matches will appear here.</div>}
      {onOpenCareerHub && <button type="button" className="sr-hub-link" onClick={onOpenCareerHub}>View saved careers in Career Hub</button>}

      <div className="sr-panel sr-questions">
        <h2>Ask AI a career question</h2>
        <p>Get tailored advice on career choices, skills, interviews, and resumes.</p>
        <form onSubmit={ask}>
          <label htmlFor="sr-question-input" className="sr-question-label">Your question</label>
          <textarea id="sr-question-input" rows="3" value={aiQuestion} onChange={e => setAIQuestion(e.target.value)}
            maxLength={500} placeholder="e.g. How can I prepare for a Data Analyst interview?" required />
          <div className="sr-question-footer">
            
            <button type="submit" className="sr-green" disabled={!aiConfigured || Boolean(busy)}>
              {busy === "ask" ? "Asking AI..." : "Ask AI"}
            </button>
          </div>
        </form>
        {aiAnswer && <div className="sr-answer" role="status"><strong>{aiAnswer.question}</strong><p>{aiAnswer.answer}</p></div>}
      </div>

      <div className="sr-section-head">
        <div><h2>Job-search websites</h2><p>Browse job opportunities across trusted career platforms.</p></div>
        <small>{resources.length} resources</small>
      </div>
      <form className="sr-directory-filter" onSubmit={filterDirectory}>
        <label htmlFor="resource-name">Find a website</label>
        <input id="resource-name" placeholder="e.g. Handshake, LinkedIn" value={directoryQuery} onChange={e => setDirectoryQuery(e.target.value)}/>
        <button type="submit" className="sr-green">Filter websites</button>
      </form>
      <div className="sr-sites">
        {resources.map(item => <article className="sr-site" key={item.id}>
          <div><span className="sr-step">{item.category}</span><h3>{item.name}</h3><p>{item.summary}</p></div>
          <div className="sr-site-actions"><a href={item.openUrl} target="_blank" rel="noopener noreferrer">Open website</a></div>
        </article>)}
      </div>
      {resources.length === 0 && <div className="sr-empty">No websites match. Try a different filter.</div>}
    </section>
  );
}
