import { useState } from "react";
import GardenScene from "./GardenScene";
import { groupNotes } from "./grouping";

const today = () => Math.floor(Date.now() / 86400000);

function countWords(text) {
  return text.split(/\s+/).filter(Boolean).length;
}

// three levels, from wide open to very focused
const PROMPTS = [
  ["Something about home", "A person who shaped you", "A sport, team or player", "Something you changed your mind about"],
  ["A match or moment you still think about", "Something people get wrong about where you're from", "A film or show ending you would defend", "A skill you are slowly getting better at"],
  ["The first time you cared about a team", "A meal that reminds you of one person", "The hardest bug you fixed recently", "A line of advice you actually followed"],
];
const LEVELS = ["Broad", "Focused", "Very specific"];

// one square per day for the last 20 weeks; entry ids are creation timestamps
function Calendar({ entries }) {
  const counts = {};
  entries.forEach((e) => {
    const day = new Date(e.id).toDateString();
    counts[day] = (counts[day] || 0) + 1;
  });
  const today = new Date();
  const total = 133 + today.getDay() + 1;
  const days = Array.from({ length: total }, (_, i) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (total - 1 - i));
    return { key: date.toDateString(), count: counts[date.toDateString()] || 0 };
  });

  return (
    <div className="home-card calendar-card">
      <h2>Planting calendar</h2>
      <div className="calendar">
        {days.map((d) => (
          <span key={d.key} title={`${d.key}: ${d.count} planted`} data-level={Math.min(d.count, 3)} />
        ))}
      </div>
    </div>
  );
}

const preview = (text) => (text.length > 180 ? `${text.slice(0, 180).trim()}…` : text);

function HomePage({ entries, onOpen, onWrite }) {
  const [level, setLevel] = useState(1);
  const [turn, setTurn] = useState(() => today());
  const [pick, setPick] = useState(() => Math.floor(Math.random() * 1000));

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const prompt = PROMPTS[level][turn % PROMPTS[level].length];
  const essays = entries.filter((e) => e.type === "essay").length;
  const words = entries.reduce((sum, e) => sum + countWords(e.notes), 0);
  const rediscover = entries[pick % entries.length];
  // ids are timestamps, so the biggest ids are usually the newest
  const recent = [...entries].sort((a, b) => b.id - a.id).slice(0, 4);
  const themes = groupNotes(entries, 0.3).filter((g) => g.length > 1).slice(0, 6);

  const link = (entry) => (
    <button className="related-link" onClick={() => onOpen(entry)}>
      {entry.title}
    </button>
  );

  return (
    <>
      <div className="hero">
        <h1>{greeting} 🌱</h1>
        <p>
          {entries.length - essays} notes, {essays} essays and {words.toLocaleString()} words planted so far.
        </p>
        <div className="spark">
          <span>Write your thoughts on:</span>
          <strong>{prompt}</strong>
          <label>
            Broad
            <input type="range" min="0" max="2" value={level} aria-valuetext={LEVELS[level]} onChange={(e) => setLevel(Number(e.target.value))} />
            Specific
          </label>
          <div>
            <button onClick={() => onWrite("notes", prompt)}>Write a note</button>
            <button onClick={() => onWrite("essays", prompt)}>Write an essay</button>
            <button onClick={() => setTurn(turn + 1)}>Another topic</button>
          </div>
        </div>
      </div>

      <GardenScene entries={entries} onOpen={onOpen} />

      <div className="home-columns">
        <Calendar entries={entries} />
      </div>

      {rediscover && (
        <>
          <div className="home-columns">
            <div className="home-card">
              <h2>Rediscover</h2>
              {link(rediscover)}
              <p>{preview(rediscover.notes)}</p>
              <button className="secondary-button" onClick={() => setPick(pick + 1)}>
                Show me another
              </button>
            </div>
            <div className="home-card">
              <h2>Recently planted</h2>
              {recent.map((entry) => (
                <p key={entry.id}>{link(entry)}</p>
              ))}
            </div>
          </div>

          {themes.length > 0 && (
            <div className="home-card">
              <h2>What's growing together</h2>
              {themes.map((group) => (
                <span className="chip" key={group[0].id}>
                  {group[0].title} + {group.length - 1} more
                </span>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}

export default HomePage;