import { useEffect, useState } from "react";
import "./App.css";
import { embedMissing, findRelated } from "./search";
import { SAMPLE_NOTES } from "./sampleNotes";
import Insights from "./Insights";
import ArticleView from "./ArticleView";
import { getReflections, saveReflections } from "./sampleReflections";
import GardenMap from "./GardenMap";
import HomePage from "./HomePage";
import { getSavedEntries, saveEntries, loadUser } from "./storage";
import Sidebar from "./Sidebar";
import { useChat } from "./useChat";
import ChatPage from "./ChatPage";
import NotesPage from "./NotesPage";
import Account from "./Account";
import { supabase } from "./supabase";
import EssayView from "./EssayView";

function App() {
  const [activePage, setActivePage] = useState("garden");
  const [openEntry, setOpenEntry] = useState(null);
  const [startTitle, setStartTitle] = useState(null);
  const [demoMode, setDemoMode] = useState(false);
  const [related, setRelated] = useState({});
  const [version, setVersion] = useState(0); // bumped after every change
  const chat = useChat();
  const entries = getSavedEntries();

  useEffect(() => {
    let cancelled = false;

    async function loadConnections() {
      try {
        await embedMissing(getSavedEntries, saveEntries);
      } catch {
        // connections are a bonus, so ignore embedding errors
      }
      if (cancelled) return;

      const all = getSavedEntries();
      setRelated(Object.fromEntries(all.map((e) => [e.id, findRelated(e, all)])));
    }

    loadConnections();
    return () => {
      cancelled = true;
    };
  }, [version]);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      // the timeout avoids calling Supabase from inside its own callback
      setTimeout(async () => {
        if (await loadUser(session?.user.id ?? null)) setVersion((v) => v + 1);
      });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // every change goes through here: read, modify, save, re-render
  function update(change) {
    saveEntries(change(getSavedEntries()));
    setVersion((v) => v + 1);
  }

  const addEntry = (data) => update((all) => [...all, { id: Date.now(), ...data }]);
  const saveEdit = (id, changes) =>
    update((all) => all.map((e) => (e.id === id ? { ...e, ...changes } : e)));
  const deleteEntry = (id) => update((all) => all.filter((e) => e.id !== id));
  const toggleType = (id) =>
    update((all) =>
      all.map((e) => (e.id === id ? { ...e, type: e.type === "essay" ? "note" : "essay" } : e)),
    );
  const loadSamples = () =>
    update((all) => {
      const titles = new Set(all.map((e) => e.title.toLowerCase()));
      return [...all, ...SAMPLE_NOTES.filter((n) => !titles.has(n.title.toLowerCase()))];
    });

  function goTo(page) {
    setActivePage(page);
    setOpenEntry(null);
    setStartTitle(null);
  }

  function startWriting(page, title = "") {
    goTo(page);
    setStartTitle(title);
  }

  function openArticle(entry) {
    setStartTitle(null);
    setOpenEntry(entry);
  }

  function renderPage() {
    if (openEntry?.type === "essay") {
      return (
        <EssayView
          key={openEntry.id}
          entry={openEntry}
          related={related[openEntry.id] || []}
          onBack={() => setOpenEntry(null)}
          onOpen={(item) => openArticle(entries.find((e) => e.id === item.id))}
        />
      );
    }
    if (openEntry) {
      return (
        <ArticleView
          entry={openEntry}
          onBack={() => setOpenEntry(null)}
          backLabel={activePage === "map" ? "Back to map" : "Back to garden"}
          related={related[openEntry.id] || []}
          onOpen={(item) => openArticle(entries.find((e) => e.id === item.id))}
        />
      );
    }
    if (activePage === "garden") {
      return (
        <>
          <Account />
          <HomePage entries={entries} onOpen={openArticle} onWrite={startWriting} />
        </>
      );
    }
    if (activePage === "map") {
      return <GardenMap entries={entries} related={related} onOpen={openArticle} />;
    }
    if (activePage === "insights") {
      return (
        <>
          <button className="secondary-button" onClick={() => setDemoMode(!demoMode)}>
            {demoMode ? "Back to my notes" : "Try student reflections demo"}
          </button>
          <Insights
            key={demoMode ? "demo" : "mine"}
            getEntries={demoMode ? getReflections : getSavedEntries}
            saveEntries={demoMode ? saveReflections : saveEntries}
          />
        </>
      );
    }
    if (activePage === "chat") return <ChatPage {...chat} />;

    return (
      <NotesPage
        key={activePage}
        isEssays={activePage === "essays"}
        entries={entries}
        related={related}
        startTitle={startTitle}
        onAdd={addEntry}
        onSave={saveEdit}
        onDelete={deleteEntry}
        onToggleType={toggleType}
        onLoadSamples={loadSamples}
        onOpen={openArticle}
      />
    );
  }

  return (
    <div className="app">
      <Sidebar activePage={activePage} goTo={goTo} />
      <Account />
      <main className="main-content">{renderPage()}</main>
    </div>
  );
}

export default App;