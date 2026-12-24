"use client";

import {
  ArrowLeft, BookOpen, Brain, Check, ChevronRight, Crown, Eye, EyeOff,
  Fingerprint, Flame, Mic, MicOff, Plus, Radio, RotateCcw, ScanSearch, Share2,
  Shield, Shuffle, UserRound, Users, VenetianMask, Volume2, X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { chooseNonRepeatingWord, CONTENT_GROUPS, getHint, selectHintStyle } from "@/lib/content";
import type { SecretWord } from "@/lib/content-types";
import { loadCareer, loadHintMemory, recordCareer, rememberHintGame, type CareerStats } from "@/lib/career";
import { guessesMatch, resolveImposterCount, ROUNDS_PER_MATCH, roomHintStrength, type OutcomeSignal } from "@/lib/rules";
import { VoteBallots } from "@/components/vote-ballots";

type Screen = "home" | "setup" | "lobby" | "reveal" | "clues" | "round-break" | "vote" | "vote-reveal" | "guess" | "recap";
type Mode = "remote" | "hotseat" | "mixed";
type VoiceMode = "open" | "push" | "listen";
type Style = "classic" | "detective" | "sensory" | "storyteller" | "chaotic" | "cryptic" | "mixed";
type Band = "strong" | "balanced" | "indirect";
type Player = { id: string; name: string; local: boolean; voice: VoiceMode; imposter?: boolean };

const STYLES: { id: Style; name: string; line: string; icon: typeof Brain }[] = [
  { id: "mixed", name: "Mixed", line: "Each game picks a personality. A hot streak still makes the next hint harder.", icon: Shuffle },
  { id: "classic", name: "Classic", line: "A neighbor, like soap for a toothbrush. Wins push it farther away.", icon: Shield },
  { id: "detective", name: "Detective", line: "Another item from the list. Wins make that item less obvious.", icon: ScanSearch },
  { id: "sensory", name: "Sensory", line: "Starts beside the secret. A hot streak turns it into a feeling.", icon: Volume2 },
  { id: "storyteller", name: "Storyteller", line: "Starts in the scene. A hot streak turns it into a mood.", icon: BookOpen },
  { id: "chaotic", name: "Chaotic", line: "Starts farther away. A hot streak adds a wildcard.", icon: Flame },
  { id: "cryptic", name: "Cryptic", line: "Starts farther away. A hot streak turns it into a riddle.", icon: Fingerprint },
];

const uid = () => Math.random().toString(36).slice(2, 9);
const shuffle = <T,>(items: T[]) => {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
};

function PhaseBar({ at }: { at: number }) {
  return <div className="phase" aria-label={`Step ${at + 1} of 6`}>{[0,1,2,3,4,5].map(i => <span className={i <= at ? "on" : ""} key={i} />)}</div>;
}

function Brand({ status, onLeave }: { status?: string; onLeave?: () => void }) {
  return <div className="topbar">
    <div className="brand"><span className="brand-mark"><VenetianMask size={19}/></span><span className="display">IMPOSTER</span></div>
    <div style={{display:"flex",alignItems:"center",gap:8}}>
      {status && <span className="pill"><span className="dot"/>{status}</span>}
      {onLeave && <button className="btn btn-secondary" style={{minHeight:40,padding:"0 12px"}} onClick={onLeave}><ArrowLeft size={16}/>Home</button>}
    </div>
  </div>;
}

export default function ImposterApp() {
  const router = useRouter();
  const [screen, setScreen] = useState<Screen>("home");
  const [name, setName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [mode, setMode] = useState<Mode>("mixed");
  const [roomCode] = useState(() => Math.random().toString(36).slice(2,8).toUpperCase());
  const [players, setPlayers] = useState<Player[]>([]);
  const [localName, setLocalName] = useState("");
  const [style, setStyle] = useState<Style>("mixed");
  const [showStyles, setShowStyles] = useState(false);
  const [difficulty, setDifficulty] = useState<"auto" | Band>("auto");
  const [imposterSetting, setImposterSetting] = useState<"auto" | "1" | "2" | "3">("auto");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voiceMode, setVoiceMode] = useState<VoiceMode>("push");
  const [round, setRound] = useState(1);
  const [clueRound, setClueRound] = useState(1);
  const [usedWords, setUsedWords] = useState<string[]>([]);
  const [currentWord, setCurrentWord] = useState<SecretWord>(() => chooseNonRepeatingWord({ seed: "opening-round" })!);
  const [turnOrder, setTurnOrder] = useState<Player[]>([]);
  const [revealIndex, setRevealIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [turn, setTurn] = useState(0);
  const [peek, setPeek] = useState(false);
  const [votes, setVotes] = useState<Record<string,string>>({});
  const [voterIndex, setVoterIndex] = useState(0);
  const [guess, setGuess] = useState("");
  const [winner, setWinner] = useState<"civilians" | "imposters">("imposters");
  const [accusedId, setAccusedId] = useState<string>();
  const [toast, setToast] = useState("");
  const [muted, setMuted] = useState(false);
  const [history, setHistory] = useState<CareerStats>({ games: 0, imposterWins: 0, civilianWins: 0, catches: 0, steals: 0, titles: "New Face" });
  const [playerSignals, setPlayerSignals] = useState<Record<string, OutcomeSignal[]>>({});
  const [currentBand, setCurrentBand] = useState<Band>("balanced");
  const [roundBand, setRoundBand] = useState<Band>("balanced");
  const [enabledGroups, setEnabledGroups] = useState<string[]>([]);
  const [winReason, setWinReason] = useState<string>("");

  const secret = currentWord;
  const activeStyle = selectHintStyle(style, secret, `${roomCode}-${round}`);
  const band: Band = roundBand;
  const hint = getHint({ word: secret, style: activeStyle, strength: band, seed: `${roomCode}-${round}` });
  const gamesPlayed = history.games;
  const careerTitle = history.titles;
  const currentReveal = turnOrder[revealIndex];
  const currentTurn = turnOrder[turn];

  useEffect(() => {
    const saved = localStorage.getItem("imposter-profile");
    queueMicrotask(() => {
      setHistory(loadCareer());
      setCurrentBand(loadHintMemory().strength);
      if (!saved) return;
      try {
        const profile = JSON.parse(saved);
        setName(profile.name || "");
        setVoiceMode(profile.voice || "push");
      } catch {}
    });
  }, []);

  useEffect(() => {
    if (!name) return;
    localStorage.setItem("imposter-profile", JSON.stringify({ name, voice: voiceMode }));
  }, [name, voiceMode]);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 1800);
  };

  const enterLobby = () => {
    const convexReady = Boolean(process.env.NEXT_PUBLIC_CONVEX_URL);
    if (joining) {
      if (!convexReady) {
        notify("Remote rooms need Convex configured. Play on one phone instead.");
        return;
      }
      sessionStorage.setItem("imposter-remote-pending", JSON.stringify({ action: "join", name: name.trim(), code: joinCode, voiceMode }));
      sessionStorage.removeItem("imposter-remote-credentials");
      router.push("/remote");
      return;
    }
    if ((mode === "remote" || mode === "mixed") && convexReady) {
      sessionStorage.setItem("imposter-remote-pending", JSON.stringify({ action: "create", name: name.trim(), mode, voiceMode }));
      sessionStorage.removeItem("imposter-remote-credentials");
      router.push("/remote");
      return;
    }
    if (mode === "remote") notify("No remote backend yet — starting a one-phone room.");
    const host = { id: uid(), name: name.trim() || "Host", local: true, voice: voiceMode };
    setPlayers([host]);
    setScreen("lobby");
  };

  const addLocal = () => {
    if (!localName.trim()) return;
    if (players.length >= 12) return notify("12 players max");
    setPlayers(p => [...p, { id: uid(), name: localName.trim(), local: true, voice: "listen" }]);
    setLocalName("");
  };

  const imposterCount = useMemo(() => {
    if (players.length < 3) return 1;
    return resolveImposterCount(
      imposterSetting === "auto" ? "auto" : (Number(imposterSetting) as 1 | 2 | 3),
      players.length,
    );
  }, [imposterSetting, players.length]);

  const startRound = (nextRound = 1) => {
    if (players.length < 3) return notify("Add at least 3 players");
    const nextWord = chooseNonRepeatingWord({
      seed: `${roomCode}-${nextRound}-${usedWords.length}`,
      excludeWords: usedWords,
      recentCategories: [currentWord.categoryId],
      categoryCooldown: 1,
      groups: enabledGroups.length ? enabledGroups : undefined,
    });
    if (nextWord) {
      setCurrentWord(nextWord);
      setUsedWords(words => [...words, nextWord.id]);
    }
    const roleOrder = shuffle(players);
    const imposters = new Set(roleOrder.slice(0, imposterCount).map(p => p.id));
    const dealt = shuffle(players.map(p => ({...p, imposter: imposters.has(p.id)})));
    const nextBand = difficulty === "auto"
      ? roomHintStrength({
          mode: "auto",
          current: currentBand,
          imposterSignals: dealt.filter(p => p.imposter).map(p => playerSignals[p.id] ?? []),
        }).strength
      : difficulty;
    setRoundBand(nextBand);
    if (difficulty === "auto") setCurrentBand(nextBand);
    setPlayers(dealt);
    setTurnOrder(dealt);
    setRound(nextRound);
    setClueRound(1);
    setRevealIndex(0); setTurn(0); setRevealed(false); setVotes({}); setVoterIndex(0); setGuess(""); setAccusedId(undefined);
    setScreen("reveal");
  };

  const continueFromVotes = () => {
    const tally: Record<string,number> = {};
    Object.values(votes).forEach(id => { tally[id] = (tally[id] || 0) + 1; });
    const sorted = Object.entries(tally).sort((a,b) => b[1] - a[1]);
    const tie = sorted.length > 1 && sorted[0][1] === sorted[1][1];
    const accused = tie ? undefined : sorted[0]?.[0];
    setAccusedId(accused);
    const caught = accused && players.find(p => p.id === accused)?.imposter;
    if (caught) setScreen("guess");
    else completeRound("imposters", accused ? "civilian-accused" : "vote-tie");
  };

  const castVote = (target: string) => {
    const voter = turnOrder[voterIndex];
    if (target === voter.id) return notify("You cannot vote for yourself");
    const next = {...votes, [voter.id]: target};
    setVotes(next);
    if (voterIndex === turnOrder.length - 1) setScreen("vote-reveal");
    else setVoterIndex(i => i + 1);
  };

  const completeRound = (who: "civilians" | "imposters", reason: string) => {
    setWinner(who);
    setWinReason(reason);
    const nextSignals = { ...playerSignals };
    for (const player of players.filter(p => p.imposter)) {
      nextSignals[player.id] = [...(nextSignals[player.id] ?? []), who === "imposters" ? "won" : "caught"];
    }
    setPlayerSignals(nextSignals);
    if (difficulty === "auto") {
      const adapted = roomHintStrength({
        mode: "auto",
        current: roundBand,
        imposterSignals: players.filter(p => p.imposter).map(p => nextSignals[p.id] ?? []),
      });
      setCurrentBand(adapted.strength);
    }
    setHistory(recordCareer({ winner: who, reason }));
    rememberHintGame({
      playedStrength: roundBand,
      imposterOutcome: who === "imposters" ? "won" : "caught",
    });
    setScreen("recap");
  };

  const submitGuess = () => completeRound(guessesMatch(guess, secret.word) ? "imposters" : "civilians", guessesMatch(guess, secret.word) ? "correct-guess" : "incorrect-guess");

  const shareRoom = async () => {
    const text = `Join my Imposter room: ${roomCode}`;
    if (navigator.share) await navigator.share({ title:"Imposter", text, url: location.href });
    else { await navigator.clipboard.writeText(text); notify("Invite copied"); }
  };

  const shareRecap = async () => {
    const names = players.filter(p => p.imposter).map(p => p.name).join(" & ");
    const text = `${winner === "imposters" ? "The Imposters escaped" : "The civilians caught them"}! ${names} — ${secret.category}: ${secret.word} (hint: ${hint})`;
    if (navigator.share) await navigator.share({title:"Imposter recap",text});
    else { await navigator.clipboard.writeText(text); notify("Recap copied"); }
  };

  if (screen === "home") return <main className="app-shell"><div className="frame">
    <Brand status="3,000 words"/>
    <section style={{padding:"7vh 0 28px"}}>
      <span className="eyebrow">The word game with something to hide</span>
      <h1 className="display hero-title gradient-text">BLEND IN.<br/>DON&apos;T BLINK.</h1>
      <p className="muted" style={{fontSize:18,lineHeight:1.55,maxWidth:530}}>Civilians know the word. Imposters get a hint. Talk, bluff, and vote before the fake slips away.</p>
    </section>
    <div className="stack">
      <button className="btn btn-primary full" onClick={() => {setJoining(false);setScreen("setup")}}><VenetianMask size={19}/>Create a game<ChevronRight size={18}/></button>
      <button className="btn btn-secondary full" onClick={() => {setJoining(true);setScreen("setup")}}><Users size={19}/>Join with a code</button>
    </div>
    <div className="grid-2" style={{marginTop:26}}>
      <div className="glass card"><Radio size={21} color="#ff6b6b"/><strong style={{display:"block",margin:"13px 0 5px"}}>Near or far</strong><small className="muted">Voice chat and pass-the-phone, together.</small></div>
      <div className="glass card"><ScanSearch size={21} color="#ff8a8a"/><strong style={{display:"block",margin:"13px 0 5px"}}>Hints you can use</strong><small className="muted">Imposters get another word from the same category.</small></div>
    </div>
    {gamesPlayed > 0 && <div className="glass card" style={{marginTop:14,display:"flex",alignItems:"center",gap:14}}>
      <div className="avatar"><Crown size={19}/></div><div className="player-meta"><span className="eyebrow">Your career · {gamesPlayed} games</span><div className="display" style={{fontSize:23}}>{careerTitle}</div></div><span className="pill">{Math.round(history.imposterWins/gamesPlayed*100)}% escapes</span>
    </div>}
  </div>{toast && <div className="toast">{toast}</div>}</main>;

  if (screen === "setup") return <main className="app-shell"><div className="frame">
    <Brand onLeave={() => setScreen("home")}/>
    <div style={{margin:"30px 0"}}><span className="eyebrow">{joining ? "Join the room" : "Start a room"}</span><h1 className="display" style={{fontSize:44,margin:"8px 0"}}>{joining ? "Your invite awaits." : "How are you playing?"}</h1></div>
    <div className="stack">
      <label><span className="eyebrow">Your name</span><input className="input" style={{marginTop:8}} value={name} onChange={e=>setName(e.target.value)} placeholder="What should we call you?" maxLength={20}/></label>
      {joining ? <label><span className="eyebrow">Room code</span><input className="input display" style={{marginTop:8,textTransform:"uppercase",letterSpacing:".18em"}} value={joinCode} onChange={e=>setJoinCode(e.target.value.toUpperCase().slice(0,6))} placeholder="ABC123"/></label> :
      <div className="grid-2">
        {([{id:"remote",label:"Remote",line:"Everyone on their phone",icon:Radio},{id:"hotseat",label:"One phone",line:"Pass and reveal",icon:UserRound},{id:"mixed",label:"Mixed",line:"Local + remote friends",icon:Users}] as const).map(m=><button key={m.id} className={`mode-card ${mode===m.id?"selected":""}`} onClick={()=>setMode(m.id)}><m.icon size={22}/><strong>{m.label}</strong><small>{m.line}</small></button>)}
      </div>}
      <button className="btn btn-primary full" disabled={!name.trim() || (joining && joinCode.length<4)} onClick={enterLobby}>{joining ? "Join room" : "Create room"}<ChevronRight size={18}/></button>
    </div>
  </div></main>;

  if (screen === "lobby") return <main className="app-shell"><div className="frame">
    <Brand status="Lobby" onLeave={() => setScreen("home")}/>
    <div className="glass card" style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
      <div><span className="eyebrow">Room code</span><div className="display" style={{fontSize:34,letterSpacing:".16em"}}>{roomCode}</div></div>
      <button className="btn btn-secondary" onClick={shareRoom}><Share2 size={17}/>Invite</button>
    </div>
    <div className="glass card" style={{marginBottom:16}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><div><span className="eyebrow">Players</span><h2 className="display" style={{margin:"5px 0"}}>{players.length} in the room</h2></div><span className="pill">{imposterCount} imposter{imposterCount>1?"s":""}</span></div>
      <div style={{marginTop:10}}>{players.map((p,i)=><div className="player-row" key={p.id}><div className="avatar">{p.name[0]?.toUpperCase()}</div><div className="player-meta"><strong>{p.name}</strong><div className="muted" style={{fontSize:12}}>{i===0?"Host · ":""}{p.local?"On this phone":"Remote"}</div></div>{i===0?<Crown size={17} color="#ff5a5a"/>:<button className="btn btn-ghost" style={{padding:5,minHeight:30}} onClick={()=>setPlayers(x=>x.filter(y=>y.id!==p.id))}><X size={16}/></button>}</div>)}</div>
      {mode!=="remote" && <div style={{display:"flex",gap:8,marginTop:12}}><input className="input" value={localName} onChange={e=>setLocalName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addLocal()} placeholder="Add a local player"/><button className="btn btn-secondary" onClick={addLocal}><Plus size={18}/></button></div>}
    </div>
    <div className="glass card stack" style={{marginBottom:16}}>
      <div><span className="eyebrow">Hint personality</span><h2 className="display" style={{margin:"5px 0 12px"}}>Same category, different word</h2><p className="muted" style={{marginTop:0}}>Hints stay in the category, like soap for a toothbrush. If the Imposters keep getting away, the next hint gets harder. If they keep getting caught, it gets easier.</p></div>
      <div className="grid-2">{STYLES.filter((_,i)=>showStyles||i<2).map(s=><button key={s.id} className={`style-card ${style===s.id?"selected":""}`} onClick={()=>setStyle(s.id)}><s.icon size={20}/><strong>{s.name}</strong><small>{s.line}</small></button>)}</div>
      <button className="btn btn-ghost full" onClick={()=>setShowStyles(x=>!x)}>{showStyles?"Show fewer":"More personalities"}</button>
    </div>
    <div className="glass card stack" style={{marginBottom:20}}>
      <div className="grid-2">
        <label><span className="eyebrow">Imposters</span><select className="input" value={imposterSetting} onChange={e=>setImposterSetting(e.target.value as typeof imposterSetting)}><option value="auto">Auto</option><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></label>
        <label><span className="eyebrow">Hint strength</span><select className="input" value={difficulty} onChange={e=>setDifficulty(e.target.value as typeof difficulty)}><option value="auto">Auto</option><option value="strong">Strong</option><option value="balanced">Balanced</option><option value="indirect">Indirect</option></select></label>
      </div>
      {mode!=="hotseat" && <div className="player-row"><div className="avatar">{voiceEnabled?<Mic size={18}/>:<MicOff size={18}/>}</div><div className="player-meta"><strong>Room voice</strong><div className="muted" style={{fontSize:12}}>Everyone controls their own microphone</div></div><button className={`btn ${voiceEnabled?"btn-lime":"btn-secondary"}`} onClick={()=>setVoiceEnabled(x=>!x)}>{voiceEnabled?"On":"Off"}</button></div>}
      <div>
        <span className="eyebrow">Packs</span>
        <div className="turn-order" style={{marginTop:8,justifyContent:"flex-start"}}>
          {CONTENT_GROUPS.map(group => {
            const on = enabledGroups.length === 0 || enabledGroups.includes(group);
            return <button type="button" key={group} className={`turn-chip ${on ? "active" : ""}`} onClick={() => setEnabledGroups(current => current.includes(group) ? current.filter(item => item !== group) : [...current, group])}>{group}</button>;
          })}
        </div>
      </div>
    </div>
    <button className="btn btn-primary full" onClick={() => startRound(1)} disabled={players.length<3}>Deal the roles <VenetianMask size={18}/></button>
    {players.length<3 && <p className="muted" style={{textAlign:"center",fontSize:13}}>Add {3-players.length} more player{3-players.length===1?"":"s"} to begin.</p>}
    <button className="btn btn-ghost full" onClick={() => setScreen("home")}><ArrowLeft size={17}/>Cancel game</button>
  </div>{toast&&<div className="toast">{toast}</div>}</main>;

  if (screen === "reveal" && currentReveal) return <main className="app-shell"><div className="frame">
    <Brand status="See your word" onLeave={() => setScreen("home")}/><PhaseBar at={0}/>
    {!revealed ? <div className="glass card role-card"><div><span className="eyebrow">Private reveal · {revealIndex+1} of {turnOrder.length}</span><h1 className="display" style={{fontSize:42,margin:"32px 0 10px"}}>Pass to<br/>{currentReveal.name}</h1><p className="muted">Click when only they can see the screen.</p></div><button className="btn btn-primary full" onClick={() => setRevealed(true)}><Eye size={19}/>Click to reveal</button></div> :
    <div className="glass card role-card"><div><span className="eyebrow">{currentReveal.imposter?"You are an":"You are a"}</span><h1 className="display" style={{fontSize:37,color:currentReveal.imposter?"#ff5a5a":"#7dffc3",margin:"12px 0"}}>{currentReveal.imposter?"IMPOSTER":"CIVILIAN"}</h1><p className="category">{secret.category}</p><div className="display secret">{currentReveal.imposter?hint:secret.word}</div>{currentReveal.imposter?<><span className="pill"><Brain size={13}/>Hint from {secret.category}</span><p className="muted" style={{fontSize:13}}>It belongs to {secret.category}, and it is not the secret. Use it to blend in, and don&apos;t say it out loud. {players.filter(p=>p.imposter&&p.id!==currentReveal.id).length>0 ? `Your team: ${players.filter(p=>p.imposter&&p.id!==currentReveal.id).map(p=>p.name).join(", ")}.` : ""}</p></>:<p className="muted">Describe it without giving it away.</p>}{voiceEnabled&&!currentReveal.local&&<><button className="mic-orb" style={{border:0}} onClick={()=>setMuted(x=>!x)}>{muted?<MicOff size={40}/>:<Mic size={40}/>}</button><div className="grid-2" style={{marginBottom:18}}>{(["open","push","listen"] as VoiceMode[]).map(v=><button className={`btn ${voiceMode===v?"btn-lime":"btn-secondary"}`} key={v} onClick={()=>setVoiceMode(v)}>{v==="open"?"Open mic":v==="push"?"Push to talk":"Listen only"}</button>)}</div></>}</div><button className="btn btn-secondary full" onClick={()=>{setRevealed(false);if(revealIndex===turnOrder.length-1)setScreen("clues");else setRevealIndex(i=>i+1)}}><EyeOff size={18}/>{revealIndex===turnOrder.length-1?"Start speaking":"Hide & pass"}</button></div>}
  </div></main>;

  if (screen === "clues" && currentTurn) {
    const lastSpeaker = turn === turnOrder.length - 1;
    const clueLabel = !lastSpeaker ? "Clue given" : clueRound < ROUNDS_PER_MATCH ? "Finish round" : "Start voting";
    return <main className="app-shell"><div className="frame">
      <Brand status={`Speaking round ${clueRound} of ${ROUNDS_PER_MATCH}`} onLeave={() => setScreen("home")}/><PhaseBar at={1}/>
      <div className="glass card" style={{textAlign:"center"}}>
        <span className="eyebrow">Speaking order · round {clueRound} of {ROUNDS_PER_MATCH}</span><div className="turn-order" style={{marginTop:12}}>{turnOrder.map((p,i)=><span key={p.id} className={`turn-chip ${i===turn?"active":""}`}>{i+1}. {p.name}</span>)}</div>
        <div style={{margin:"40px 0 20px"}}><span className="muted">It&apos;s your turn</span><h1 className="display" style={{fontSize:48,margin:"5px 0"}}>{currentTurn.name}</h1><p className="muted">Give one clue out loud. The vote comes after round {ROUNDS_PER_MATCH}.</p>{peek ? <div className="display" style={{fontSize:28,marginTop:12,color:currentTurn.imposter?"#ff5a5a":"#7dffc3"}}>{currentTurn.imposter?"IMPOSTER":"CIVILIAN"} · {currentTurn.imposter?hint:secret.word}</div> : null}<button className="btn btn-secondary full" style={{marginTop:12}} onClick={()=>setPeek(value=>!value)}><Eye size={18}/>{peek?"Hide word":"Click to reveal"}</button></div>
        {voiceEnabled&&!currentTurn.local ? <><button className="mic-orb" style={{border:0}} onClick={()=>setMuted(x=>!x)}>{muted?<MicOff size={40}/>:<Mic size={40}/>}</button><div className="grid-2" style={{marginBottom:18}}>{(["open","push","listen"] as VoiceMode[]).map(v=><button className={`btn ${voiceMode===v?"btn-lime":"btn-secondary"}`} key={v} onClick={()=>setVoiceMode(v)}>{v==="open"?"Open mic":v==="push"?"Push to talk":"Listen only"}</button>)}</div></>:<div className="mic-orb"><Volume2 size={40}/></div>}
        <button className="btn btn-primary full" onClick={()=>{setPeek(false);if(!lastSpeaker)setTurn(i=>i+1);else if(clueRound<ROUNDS_PER_MATCH)setScreen("round-break");else{setVoterIndex(0);setScreen("vote")}}}><Check size={18}/>{clueLabel}</button>
      </div>
    </div></main>;
  }

  if (screen === "round-break") return <main className="app-shell"><div className="frame">
    <Brand status={`Speaking round ${clueRound} of ${ROUNDS_PER_MATCH}`} onLeave={() => setScreen("home")}/><PhaseBar at={1}/>
    <div className="glass card">
      <span className="eyebrow">Same word</span>
      <h1 className="display" style={{fontSize:42,margin:"9px 0"}}>Round {clueRound} is done.</h1>
      <p className="muted">{ROUNDS_PER_MATCH - clueRound === 1 ? "One speaking round left, then everyone votes. That vote ends the game." : `${ROUNDS_PER_MATCH - clueRound} speaking rounds left, then everyone votes. That vote ends the game.`}</p>
      <button className="btn btn-primary full" style={{marginTop:22}} onClick={() => { setPeek(false); setTurn(0); setClueRound(value => value + 1); setScreen("clues"); }}>Start round {clueRound + 1}</button>
    </div>
  </div></main>;

  if (screen === "vote") { const voter=turnOrder[voterIndex]; return <main className="app-shell"><div className="frame">
    <Brand status="Vote" onLeave={() => setScreen("home")}/><PhaseBar at={2}/><div className="glass card"><span className="eyebrow">Private vote · {voterIndex+1} of {turnOrder.length}</span><h1 className="display" style={{fontSize:38,margin:"9px 0"}}>{voter.name}, who&apos;s faking it?</h1><p className="muted">Choose carefully. You only get one vote. The tally stays hidden until everyone has voted.</p><div className="vote-grid" style={{marginTop:22}}>{players.filter(p=>p.id!==voter.id).map(p=><button className="mode-card vote-card" key={p.id} onClick={()=>castVote(p.id)}><div className="avatar">{p.name[0]}</div><strong>{p.name}</strong></button>)}</div></div>
  </div>{toast&&<div className="toast">{toast}</div>}</main> }

  if (screen === "vote-reveal") {
    const rows = turnOrder.map((voter) => ({ voter: voter.name, target: players.find((player) => player.id === votes[voter.id])?.name ?? "—" }));
    const counts = new Map<string, number>();
    for (const target of Object.values(votes)) counts.set(target, (counts.get(target) ?? 0) + 1);
    const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]);
    const tied = ranked.length > 1 && ranked[0][1] === ranked[1][1];
    const leader = players.find((player) => player.id === ranked[0]?.[0])?.name;
    return <main className="app-shell"><div className="frame">
      <Brand status="Vote" onLeave={() => setScreen("home")}/><PhaseBar at={3}/>
      <div className="glass card">
        <span className="eyebrow">Votes are in</span>
        <h1 className="display" style={{fontSize:40,margin:"9px 0"}}>{tied ? "Nobody has a majority." : `${leader} is accused.`}</h1>
        <p className="muted">Look through every ballot, then continue. The round does not end on the last vote.</p>
        <VoteBallots rows={rows}/>
        <button className="btn btn-primary full" style={{marginTop:22}} onClick={continueFromVotes}>Continue</button>
      </div>
    </div></main>;
  }

  if (screen === "guess") return <main className="app-shell"><div className="frame">
    <Brand status="Last chance" onLeave={() => setScreen("home")}/><PhaseBar at={4}/><div className="glass card role-card"><div><span className="eyebrow">The room found an Imposter</span><h1 className="display" style={{fontSize:48,margin:"14px 0"}}>STEAL THE WIN.</h1><p className="muted">Imposter team, name the exact secret word.</p><div style={{marginTop:30}}><span className="category">{secret.category}</span><div className="display" style={{fontSize:34,marginTop:8}}>Related word: {hint}</div></div></div><div className="stack"><input className="input" value={guess} onChange={e=>setGuess(e.target.value)} placeholder="Type the secret word…" autoFocus/><button className="btn btn-primary full" onClick={submitGuess} disabled={!guess.trim()}>Lock in guess</button></div></div>
  </div></main>;

  if (screen !== "recap") return null;
  const ballots = turnOrder.map((voter) => ({ voter: voter.name, target: players.find((player) => player.id === votes[voter.id])?.name ?? "—" }));
  return <main className="app-shell"><div className="frame">
    <Brand status="Game over" onLeave={() => setScreen("home")}/><PhaseBar at={5}/><div className="glass card" style={{textAlign:"center"}}>
      <span className="eyebrow">{winner==="imposters"?"They got away with it":"Case closed"}</span><h1 className="display gradient-text" style={{fontSize:50,lineHeight:1,margin:"12px 0 28px"}}>{winner==="imposters"?"IMPOSTERS WIN":"CIVILIANS WIN"}</h1>
      <div className="result-word" style={{marginTop:9}}><span className="muted">Secret word</span><strong>{secret.word}</strong></div>
      <div className="result-word" style={{marginTop:9}}><span className="muted">Related hint</span><strong>{hint}</strong></div>
      <div className="result-word" style={{marginTop:9}}><span className="muted">Imposter{players.filter(p=>p.imposter).length>1?"s":""}</span><strong>{players.filter(p=>p.imposter).map(p=>p.name).join(" & ")}</strong></div>
      {accusedId && <div className="result-word" style={{marginTop:9}}><span className="muted">Accused</span><strong>{players.find(p=>p.id===accusedId)?.name}</strong></div>}
      <VoteBallots rows={ballots}/>
      <div className="grid-2" style={{marginTop:24}}><button className="btn btn-secondary" onClick={shareRecap}><Share2 size={17}/>Share recap</button><button className="btn btn-primary" onClick={() => startRound(round + 1)}><RotateCcw size={17}/>New game</button></div>
      <button className="btn btn-ghost full" style={{marginTop:8}} onClick={()=>setScreen("lobby")}>Change settings</button>
      {winReason && difficulty === "auto" && <p className="muted" style={{fontSize:13,marginTop:12}}>The next game may adjust the hint.</p>}
    </div>
  </div>{toast&&<div className="toast">{toast}</div>}</main>;
}
