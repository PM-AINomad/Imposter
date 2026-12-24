"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Crowd } from "@/components/crowd";
import { OnePhone } from "@/components/one-phone";
import { Choices, Screen } from "@/components/table";
import { useLatestVersion } from "@/components/use-latest-version";

type View = "home" | "one-phone" | "create" | "join";
type Mode = "remote" | "mixed";

const MODES = [
  { id: "remote", label: "Everyone has their own phone", line: "In the same room or far apart" },
  { id: "mixed", label: "Some people share a phone", line: "The rest join with the code" },
] as const;

function Home({ onPick }: { onPick: (view: View) => void }) {
  useLatestVersion();
  return (
    <main className="home">
      <Crowd/>
      <div className="home-panel">
        <div>
          <h1 className="home-name">Imposter</h1>
          <p className="lede">Everyone gets the same secret word. The imposter only gets a hint. Talk it out, then vote.</p>
        </div>
        <div className="home-actions">
          <button className="btn" onClick={() => onPick("one-phone")}>Play on one phone</button>
          <div className="home-online">
            <button className="btn btn-quiet" onClick={() => onPick("create")}>Play online</button>
            <button className="btn btn-quiet" onClick={() => onPick("join")}>Join a game</button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ImposterApp() {
  const router = useRouter();
  const [view, setView] = useState<View>("home");
  const [name, setName] = useState("");
  const [voiceMode, setVoiceMode] = useState("push");
  const [joinCode, setJoinCode] = useState("");
  const [mode, setMode] = useState<Mode>("remote");
  const [toast, setToast] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("imposter-profile");
    if (!saved) return;
    queueMicrotask(() => {
      try {
        const profile = JSON.parse(saved);
        setName(profile.name || "");
        setVoiceMode(profile.voice || "push");
      } catch {}
    });
  }, []);

  const goOnline = () => {
    if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
      setToast("Online games aren’t available right now. Play on one phone instead.");
      window.setTimeout(() => setToast(""), 2600);
      return;
    }
    const player = name.trim();
    localStorage.setItem("imposter-profile", JSON.stringify({ name: player, voice: voiceMode }));
    sessionStorage.setItem("imposter-remote-pending", JSON.stringify(view === "join"
      ? { action: "join", name: player, code: joinCode, voiceMode }
      : { action: "create", name: player, mode, voiceMode }));
    sessionStorage.removeItem("imposter-remote-credentials");
    router.push("/remote");
  };

  if (view === "one-phone") return <OnePhone onHome={() => setView("home")}/>;

  if (view === "home") return <Home onPick={setView}/>;

  const joining = view === "join";
  const ready = Boolean(name.trim()) && (!joining || joinCode.length >= 4);
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (ready) goOnline(); }}>
      <Screen key={view} onLeave={() => setView("home")} leaveLabel="Back" toast={toast} actions={
        <button className="btn" type="submit" disabled={!ready}>{joining ? "Join the game" : "Create the game"}</button>
      }>
        <h1 className="title">{joining ? "Join a game" : "Play online"}</h1>
        <label className="field">Your name
          <input className="input" value={name} onChange={(event) => setName(event.target.value)} maxLength={20} autoComplete="given-name" enterKeyHint="next"/>
        </label>
        {joining
          ? <label className="field">Game code
              <input className="input input-code" value={joinCode} onChange={(event) => setJoinCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/gu, "").slice(0, 6))} placeholder="ABC123" autoCapitalize="characters" autoComplete="off" spellCheck={false}/>
            </label>
          : <Choices legend="Who’s on what?" name="mode" value={mode} options={MODES} onChange={setMode}/>}
      </Screen>
    </form>
  );
}
