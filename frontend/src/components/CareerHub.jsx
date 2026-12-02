import { useEffect, useState } from "react";
import { jobSearchLink } from "./jobSearchLinks.js";
import "./CareerHub.css";

const sites = [
  { id: "linkedin", name: "LinkedIn" }, { id: "indeed", name: "Indeed" },
  { id: "handshake", name: "Handshake" }, { id: "google", name: "Google Jobs" },
];

export default function CareerHub({ onExplore }) {
  const [saved, setSaved] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [siteById, setSiteById] = useState({});
  const [removing, setRemoving] = useState(null);

  useEffect(() => {
    fetch("/api/resources/ai/bookmarks", { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Could not load saved careers."); return r.json(); })
      .then(setSaved).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, []);

  async function remove(id) {
    if (!window.confirm("Remove this career from Career Hub?")) return;
    setRemoving(id); setError("");
    try {
      const r = await fetch(`/api/resources/ai/bookmarks/${id}`, { method: "DELETE", credentials: "include" });
      if (!r.ok) throw new Error("Unable to remove saved career.");
      setSaved(old => old.filter(c => c.id !== id));
    } catch (e) { setError(e.message); }
    finally { setRemoving(null); }
  }

  return <section className="ch-page">
    <h1>Career Hub</h1>
    <p>Explore career paths you have saved.</p>
    <div className="ch-banner">
      <div><h2>My saved careers</h2></div>
      <button type="button" onClick={onExplore}>Explore careers</button>
    </div>
    {error && <p role="alert" className="ch-error">{error}</p>}
    {loading ? <p>Loading saved careers...</p> : saved.length === 0
      ? <div className="ch-empty">No saved careers yet.</div>
      : <div className="ch-grid">{saved.map(item => {
        const site = siteById[item.id] || "linkedin";
        return <article className="ch-card" key={item.id}>
          <div className="ch-card-heading"><span>Saved career</span><button type="button" onClick={() => remove(item.id)} disabled={removing === item.id}>Remove</button></div>
          <h3>{item.title}</h3>
          <p>{item.reason}</p>
          <p><strong>Skill to practice:</strong> {item.skill}</p>
          <small>Search: {item.role}{item.location ? ` · ${item.location}` : ""}</small>
          <div className="ch-search"><label htmlFor={`saved-site-${item.id}`}>Search for jobs on</label>
            <select id={`saved-site-${item.id}`} value={site} onChange={e => setSiteById(old => ({...old, [item.id]:e.target.value}))}>
              {sites.map(s => <option value={s.id} key={s.id}>{s.name}</option>)}
            </select>
            <a href={jobSearchLink(site, item.title, item.location, item.type, item.mode)} target="_blank" rel="noopener noreferrer">{site === "handshake" ? "Open Handshake" : "Open job search"}</a>
          </div>
        </article>;
      })}</div>}
    
  </section>;
}
