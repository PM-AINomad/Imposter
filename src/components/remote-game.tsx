"use client";

import {
  ArrowLeft,
  Check,
  ChevronRight,
  Crown,
  Eye,
  EyeOff,
  Headphones,
  Mic,
  Plus,
  Radio,
  RotateCcw,
  Share2,
  Users,
  VenetianMask,
  Vote,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";

import { VoiceRoom, type VoicePreference } from "@/components/voice-room";
import { RoomChat } from "@/components/room-chat";
import { VoteBallots } from "@/components/vote-ballots";
import { recordCareer, rememberHintGame } from "@/lib/career";
import { CONTENT_GROUPS } from "@/lib/content";
import { HINT_PERSONALITIES } from "@/lib/personalities";
import {
  RemoteRoomClient,
  type RemoteRoomView,
  type RoomCredentials,
} from "@/lib/remote-room";
import { resolveImposterCount, ROUNDS_PER_MATCH } from "@/lib/rules";

const CREDENTIALS_KEY = "imposter-remote-credentials";
const REMOTE_PENDING_KEY = "imposter-remote-pending";

type PendingRoom =
  | { action: "create"; name: string; mode?: "remote" | "mixed" | "hotseat"; voiceMode?: VoicePreference }
  | { action: "join"; name: string; code: string; voiceMode?: VoicePreference };

type PrivateRole = RemoteRoomView["privateRole"];

function message(error: unknown) {
  return error instanceof Error ? error.message.replace(/^.*?Uncaught Error:\s*/u, "") : "Something went wrong";
}

function Brand({ status, onLeave }: { status?: string; onLeave?: () => void }) {
  return (
    <div className="topbar">
      <div className="brand">
        <span className="brand-mark"><VenetianMask size={19}/></span>
        <span className="display">IMPOSTER</span>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        {status && <span className="pill"><span className="dot"/>{status}</span>}
        {onLeave && <button className="btn btn-secondary" style={{minHeight:40,padding:"0 12px"}} onClick={onLeave}><ArrowLeft size={16}/>Home</button>}
      </div>
    </div>
  );
}

function PhaseBar({ phase }: { phase: string }) {
  const phases = ["reveal", "clues", "vote", "vote-reveal", "guess", "recap"];
  const at = Math.max(0, phases.indexOf(phase === "round-break" ? "clues" : phase));
  return (
    <div className="phase" aria-label={`Step ${at + 1} of 6`}>
      {phases.map((item, index) => <span className={index <= at ? "on" : ""} key={item}/>)}
    </div>
  );
}

function PlayerName({ view, id }: { view: RemoteRoomView; id: string | null }) {
  return <>{view.players.find((player) => player._id === id)?.name ?? "Unknown player"}</>;
}

function RoleCard({
  role,
  playerName,
  players,
}: {
  role: PrivateRole;
  playerName: string;
  players: RemoteRoomView["players"];
}) {
  return (
    <div>
      <span className="eyebrow">{playerName} is {role?.role === "imposter" ? "an" : "a"}</span>
      <h1 className={`display role-name ${role?.role === "imposter" ? "imposter" : "civilian"}`}>
        {role?.role === "imposter" ? "IMPOSTER" : "CIVILIAN"}
      </h1>
      {role?.role === "civilian" ? (
        <>
          <p className="category">{role.secret.category}</p>
          <div className="display secret">{role.secret.answer}</div>
          <p className="muted">Describe it without giving it away.</p>
        </>
      ) : role?.role === "imposter" ? (
        <>
          <p className="category">{role.category}</p>
          <div className="display secret">{role.hint}</div>
          <p className="muted">Hint from {role.category}. It is not the secret. Don&apos;t say this hint out loud.</p>
          {role.fellowImposterIds.length > 0 && (
            <p className="muted">Your team: {role.fellowImposterIds.map((id) => players.find((player) => player._id === id)?.name).join(", ")}</p>
          )}
        </>
      ) : (
        <p className="muted">Loading role…</p>
      )}
    </div>
  );
}

export default function RemoteGame() {
  const router = useRouter();
  const client = useMemo(() => new RemoteRoomClient(), []);
  const started = useRef(false);
  const careerRecorded = useRef<number>(0);
  const [credentials, setCredentials] = useState<RoomCredentials | null>(null);
  const [view, setView] = useState<RemoteRoomView | null>(null);
  const [initialized, setInitialized] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showRole, setShowRole] = useState(false);
  const [clue, setClue] = useState("");
  const [guess, setGuess] = useState("");
  const [setupName, setSetupName] = useState("");
  const [setupCode, setSetupCode] = useState("");
  const [setupMode, setSetupMode] = useState<"create" | "join">("join");
  const [voiceMode, setVoiceMode] = useState<VoicePreference>("push");
  const [localName, setLocalName] = useState("");
  const [actingAs, setActingAs] = useState<string | null>(null);
  const [peekWord, setPeekWord] = useState(false);

  const saveCredentials = useCallback((next: RoomCredentials) => {
    sessionStorage.setItem(CREDENTIALS_KEY, JSON.stringify(next));
    sessionStorage.removeItem(REMOTE_PENDING_KEY);
    setCredentials(next);
  }, []);

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("code");
    if (code) {
      queueMicrotask(() => {
        setSetupCode(code.toUpperCase().replace(/[^A-Z0-9]/gu, "").slice(0, 6));
        setSetupMode("join");
      });
    }
  }, []);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const resume = async () => {
      try {
        const saved = sessionStorage.getItem(CREDENTIALS_KEY);
        if (saved) {
          saveCredentials(JSON.parse(saved) as RoomCredentials);
          return;
        }
        const pendingValue = sessionStorage.getItem(REMOTE_PENDING_KEY);
        if (!pendingValue) return;
        const pending = JSON.parse(pendingValue) as PendingRoom;
        setSetupName(pending.name);
        setSetupMode(pending.action);
        if (pending.voiceMode) setVoiceMode(pending.voiceMode);
        if (pending.action === "join") setSetupCode(pending.code);
        const next = pending.action === "create"
          ? await client.create(pending.name, pending.mode === "hotseat" ? "hotseat" : "remote", pending.voiceMode ?? "push")
          : await client.join(pending.code, pending.name, pending.voiceMode ?? "push");
        saveCredentials(next);
      } catch (reason) {
        sessionStorage.removeItem(CREDENTIALS_KEY);
        setError(message(reason));
      } finally {
        setInitialized(true);
      }
    };
    void resume();
  }, [client, saveCredentials]);

  const refresh = useCallback(async () => {
    if (!credentials) return;
    const next = await client.view(credentials);
    if (next.hostToken && next.hostToken !== credentials.hostToken) {
      const merged = { ...credentials, hostToken: next.hostToken };
      sessionStorage.setItem(CREDENTIALS_KEY, JSON.stringify(merged));
      setCredentials(merged);
    }
    setView(next);
    setError("");
  }, [client, credentials]);

  useEffect(() => {
    if (!credentials) return;
    let active = true;
    const poll = async () => {
      try {
        const next = await client.view(credentials);
        if (!active) return;
        if (next.hostToken && next.hostToken !== credentials.hostToken) {
          const merged = { ...credentials, hostToken: next.hostToken };
          sessionStorage.setItem(CREDENTIALS_KEY, JSON.stringify(merged));
          setCredentials(merged);
        }
        setView(next);
        setError("");
      } catch (reason) {
        if (active) setError(message(reason));
      }
    };
    void poll();
    const timer = window.setInterval(poll, 1200);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [client, credentials]);

  useEffect(() => {
    queueMicrotask(() => {
      setShowRole(false);
      setClue("");
      setGuess("");
      setActingAs(null);
    });
  }, [view?.round?.number]);

  useEffect(() => {
    if (view?.round?.phase === "recap" && view.round.recap && careerRecorded.current !== view.round.number) {
      careerRecorded.current = view.round.number;
      const recap = view.round.recap;
      recordCareer(recap.result);
      const iWasImposter = recap.roles[view.me._id] === "imposter";
      rememberHintGame({
        playedStrength: recap.secret.strength,
        imposterOutcome: iWasImposter ? (recap.result.winner === "imposters" ? "won" : "caught") : undefined,
      });
    }
  }, [view?.round?.number, view?.round?.phase, view?.round?.recap]);

  const act = async (action: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
      await refresh();
    } catch (reason) {
      setError(message(reason));
    } finally {
      setBusy(false);
    }
  };

  const connect = async (event: FormEvent) => {
    event.preventDefault();
    if (!setupName.trim() || (setupMode === "join" && setupCode.length < 4)) return;
    await act(async () => {
      const next = setupMode === "create"
        ? await client.create(setupName.trim(), "remote", voiceMode)
        : await client.join(setupCode, setupName.trim(), voiceMode);
      saveCredentials(next);
    });
  };

  const leave = () => {
    if (credentials) void client.leave(credentials).catch(() => undefined);
    sessionStorage.removeItem(CREDENTIALS_KEY);
    sessionStorage.removeItem(REMOTE_PENDING_KEY);
    router.push("/");
  };

  if (!initialized || (credentials && !view)) {
    return (
      <main className="app-shell"><div className="frame">
        <Brand status="Connecting" onLeave={leave}/>
        <div className="glass card" style={{textAlign: "center", paddingBlock: 48}}>
          <Radio size={36} color="#ff6b6b"/>
          <h1 className="display" style={{fontSize: 38}}>Joining the room…</h1>
          <p className="muted">Securing your private seat.</p>
          {error && <p className="error-text" role="alert">{error}</p>}
          <button className="btn btn-ghost full" onClick={leave}><ArrowLeft size={17}/>Cancel</button>
        </div>
      </div></main>
    );
  }

  if (!credentials || !view) {
    return (
      <main className="app-shell"><div className="frame">
        <Brand onLeave={() => router.push("/")}/>
        <div style={{margin: "30px 0"}}>
          <span className="eyebrow">Remote room</span>
          <h1 className="display" style={{fontSize: 44, margin: "8px 0"}}>Play from your own phone.</h1>
        </div>
        <form className="stack" onSubmit={connect}>
          <div className="grid-2">
            <button type="button" className={`mode-card ${setupMode === "create" ? "selected" : ""}`} onClick={() => setSetupMode("create")}>
              <VenetianMask size={21}/><strong>Create</strong><small>Host a new room</small>
            </button>
            <button type="button" className={`mode-card ${setupMode === "join" ? "selected" : ""}`} onClick={() => setSetupMode("join")}>
              <Users size={21}/><strong>Join</strong><small>Use an invite code</small>
            </button>
          </div>
          <input className="input" value={setupName} onChange={(event) => setSetupName(event.target.value)} placeholder="Your name" maxLength={30}/>
          {setupMode === "join" && (
            <input className="input display code-input" value={setupCode} onChange={(event) => setSetupCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/gu, "").slice(0, 6))} placeholder="ROOM CODE" maxLength={6}/>
          )}
          <div className="grid-2">
            <button type="button" className={`mode-card ${voiceMode === "open" ? "selected" : ""}`} onClick={() => setVoiceMode("open")}><Mic size={20}/><strong>Open mic</strong><small>Talk freely</small></button>
            <button type="button" className={`mode-card ${voiceMode === "push" ? "selected" : ""}`} onClick={() => setVoiceMode("push")}><Radio size={20}/><strong>Push to talk</strong><small>Speak when ready</small></button>
            <button type="button" className={`mode-card ${voiceMode === "listen" ? "selected" : ""}`} onClick={() => setVoiceMode("listen")}><Headphones size={20}/><strong>Listen only</strong><small>Keep your mic off</small></button>
          </div>
          <button className="btn btn-primary full" disabled={busy || !setupName.trim() || (setupMode === "join" && setupCode.length < 4)}>
            {busy ? "Connecting…" : setupMode === "create" ? "Create room" : "Join room"}<ChevronRight size={18}/>
          </button>
          {error && <p className="error-text" role="alert">{error}</p>}
        </form>
      </div></main>
    );
  }

  const meId = view.me._id;
  const round = view.round;
  const isHost = view.isHost || Boolean(credentials.hostToken);
  const playerById = new Map(view.players.map((player) => [player._id, player]));
  const controlledIds = [meId, ...view.hotseatPlayerIds];
  const shareRoom = async () => {
    const url = `${window.location.origin}/remote?code=${view.room.code}`;
    const text = `Join my Imposter room: ${view.room.code}`;
    if (navigator.share) await navigator.share({title: "Imposter", text, url});
    else await navigator.clipboard.writeText(`${text}\n${url}`);
  };
  const chat = (
    <RoomChat view={view} client={client} credentials={credentials} onError={setError}/>
  );

  if (view.room.phase === "lobby") {
    const enabledGroups = view.room.settings.enabledGroups ?? [];
    const estimatedImposters = resolveImposterCount(
      view.room.settings.imposterCount === "auto" || view.room.settings.imposterCount === undefined
        ? "auto"
        : (Math.min(3, Number(view.room.settings.imposterCount)) as 1 | 2 | 3),
      Math.max(3, view.players.length),
    );
    return (
      <main className="app-shell"><div className="frame">
        <Brand status="Lobby" onLeave={leave}/>
        <div className="glass card invite-card">
          <div><span className="eyebrow">Invite code</span><div className="display room-code">{view.room.code}</div></div>
          <button className="btn btn-secondary" onClick={shareRoom}><Share2 size={17}/>Invite</button>
        </div>
        <div className="glass card" style={{marginBottom: 16}}>
          <div className="section-heading">
            <div><span className="eyebrow">Players</span><h1 className="display section-title">{view.players.length} in the room</h1></div>
            <span className="pill">{view.players.length >= 3 ? `${estimatedImposters} imposter${estimatedImposters > 1 ? "s" : ""}` : "Need 3"}</span>
          </div>
          <div style={{marginTop: 10}}>
            {view.players.map((player) => (
              <div className="player-row" key={player._id}>
                <div className="avatar">{player.name[0]?.toUpperCase()}</div>
                <div className="player-meta">
                  <strong>{player.name}</strong>
                  <div className="muted player-caption">
                    {player._id === meId ? "You · " : ""}
                    {player.connection === "hotseat" ? "On this phone" : player.connected ? "On their phone" : "Disconnected"}
                  </div>
                </div>
                {isHost && player._id === meId && <Crown size={17} color="#ff5a5a"/>}
                {isHost && player._id !== meId && (
                  <button className="btn btn-ghost" style={{padding: 5, minHeight: 30}} onClick={() => void act(() => client.removePlayer(credentials, player._id))}>
                    <X size={16}/>
                  </button>
                )}
              </div>
            ))}
          </div>
          {isHost && view.players.length < 12 && (
            <div style={{display: "flex", gap: 8, marginTop: 12}}>
              <input className="input" value={localName} onChange={(event) => setLocalName(event.target.value)} onKeyDown={(event) => event.key === "Enter" && localName.trim() && void act(async () => { await client.addHotseat(credentials, localName.trim()); setLocalName(""); })} placeholder="Add a local player"/>
              <button className="btn btn-secondary" onClick={() => localName.trim() && void act(async () => { await client.addHotseat(credentials, localName.trim()); setLocalName(""); })}><Plus size={18}/></button>
            </div>
          )}
        </div>
        {isHost ? (
          <>
            <div className="glass card stack" style={{marginBottom: 16}}>
              <span className="eyebrow">Room settings</span>
              <p className="muted" style={{fontSize: 13, margin: 0}}>Three speaking rounds, then one vote. Hints stay in the category, like soap for a toothbrush. If the Imposters keep getting away, the next hint gets harder. If they keep getting caught, it gets easier.</p>
              <div className="grid-2">
                <label><span className="muted player-caption">Imposters</span><select className="input" value={String(view.room.settings.imposterCount ?? "auto")} onChange={(event) => void act(() => client.settings(credentials, {imposterCount: event.target.value === "auto" ? "auto" : Number(event.target.value)}))}><option value="auto">Auto</option><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></label>
                <label><span className="muted player-caption">Hint style</span><select className="input" value={view.room.settings.hintPersonality ?? "mixed"} onChange={(event) => void act(() => client.settings(credentials, {hintPersonality: event.target.value as "mixed" | "classic" | "detective" | "sensory" | "storyteller" | "chaotic" | "cryptic"}))}><option value="mixed">Mixed</option>{HINT_PERSONALITIES.filter((item) => item.id !== "mixed").map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
              </div>
              <div className="grid-2">
                <label><span className="muted player-caption">Hint strength</span><select className="input" value={view.room.settings.difficultyMode ?? "auto"} onChange={(event) => void act(() => client.settings(credentials, {difficultyMode: event.target.value as "auto" | "strong" | "balanced" | "indirect"}))}><option value="auto">Auto</option><option value="strong">Strong</option><option value="balanced">Balanced</option><option value="indirect">Indirect</option></select></label>
                <label><span className="muted player-caption">Room voice</span><select className="input" value={view.room.settings.voiceEnabled === false ? "off" : "on"} onChange={(event) => void act(() => client.settings(credentials, {voiceEnabled: event.target.value === "on"}))}><option value="on">On</option><option value="off">Off</option></select></label>
              </div>
              {view.room.settings.voiceEnabled !== false && view.me.connection === "remote" && (
                <div className="grid-2">
                  {(["open", "push", "listen"] as VoicePreference[]).map((mode) => (
                    <button key={mode} className={`mode-card ${voiceMode === mode ? "selected" : ""}`} onClick={() => { setVoiceMode(mode); void act(() => client.setVoiceMode(credentials, mode)); }}>
                      <strong>{mode === "open" ? "Open mic" : mode === "push" ? "Push to talk" : "Listen only"}</strong>
                    </button>
                  ))}
                </div>
              )}
              <div>
                <span className="muted player-caption">Packs · empty means all</span>
                <div className="turn-order" style={{marginTop: 8, justifyContent: "flex-start"}}>
                  {CONTENT_GROUPS.map((group) => {
                    const selected = enabledGroups.length === 0 || enabledGroups.includes(group);
                    return (
                      <button
                        type="button"
                        key={group}
                        className={`turn-chip ${selected ? "active" : ""}`}
                        onClick={() => {
                          const current = enabledGroups.length === 0 ? [...CONTENT_GROUPS] : enabledGroups;
                          const next = current.includes(group)
                            ? current.filter((item) => item !== group)
                            : [...current, group];
                          void act(() =>
                            client.settings(credentials, {
                              enabledGroups: next.length === CONTENT_GROUPS.length ? [] : next,
                            }),
                          );
                        }}
                      >
                        {group}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <button className="btn btn-primary full" disabled={busy || view.players.length < 3} onClick={() => void act(() => client.start(credentials))}>Deal the roles<VenetianMask size={18}/></button>
            {view.players.length < 3 && <p className="muted waiting-copy">Waiting for {3 - view.players.length} more player{3 - view.players.length === 1 ? "" : "s"}.</p>}
          </>
        ) : (
          <div className="glass card waiting-card"><Radio size={24}/><div><strong>Waiting for the host</strong><p className="muted">The game will begin here automatically.</p></div></div>
        )}
        <button className="btn btn-ghost full" onClick={leave}><ArrowLeft size={17}/>{isHost ? "Cancel game" : "Leave game"}</button>
        {chat}
        {error && <p className="error-text" role="alert">{error}</p>}
      </div></main>
    );
  }

  if (!round) return null;

  const pendingReveal = controlledIds.find((id) => !round.revealedPlayerIds.includes(id));
  const revealTarget = actingAs && !round.revealedPlayerIds.includes(actingAs) ? actingAs : pendingReveal ?? meId;
  const revealRoleView: PrivateRole =
    revealTarget === meId ? view.privateRole : view.controlledRoles?.[revealTarget] ?? null;
  const joinVoice = view.room.settings.voiceEnabled !== false && view.me.connection === "remote";
  const voice = joinVoice ? <VoiceRoom roomId={view.room._id} seatToken={credentials.seatToken} mode={voiceMode}/> : null;
  const clueRound = round.clueRound || 1;

  if (round.phase === "reveal") {
    const roleReady = !pendingReveal;
    const passingPhone = revealTarget !== meId;
    return (
      <main className="app-shell"><div className="frame">
        <Brand status="See your word" onLeave={leave}/><PhaseBar phase={round.phase}/>
        {voice}
        {!showRole && !roleReady ? (
          <div className="glass card role-card">
            <div>
              <span className="eyebrow">{passingPhone ? "Private reveal · pass the phone" : "Your role"}</span>
              <h1 className="display role-title">{passingPhone ? <>Pass to<br/>{playerById.get(revealTarget)?.name}</> : <>Click to see<br/>your word</>}</h1>
              <p className="muted">{passingPhone ? "Click when only they can see the screen." : "See if you are a civilian or an imposter."}</p>
            </div>
            <button className="btn btn-primary full" onClick={() => { setActingAs(revealTarget); setShowRole(true); }}><Eye size={19}/>Click to reveal</button>
          </div>
        ) : roleReady ? (
          <div className="glass card waiting-card">
            <Check size={28}/>
            <div><strong>This phone is ready</strong><p className="muted">{round.revealedPlayerIds.length} of {view.players.length} players ready.</p></div>
            {isHost && view.players.some((player) => !player.connected && !round.revealedPlayerIds.includes(player._id)) && (
              <button className="btn btn-secondary" disabled={busy} onClick={() => void act(() => client.skipDisconnected(credentials))}>Skip disconnected</button>
            )}
          </div>
        ) : (
          <div className="glass card role-card">
            <RoleCard role={revealRoleView} playerName={playerById.get(revealTarget)?.name ?? "Player"} players={view.players}/>
            <button className="btn btn-secondary full" disabled={busy || !revealRoleView} onClick={() => void act(async () => {
              await client.reveal(credentials, revealTarget === meId ? undefined : revealTarget);
              setShowRole(false);
            })}><EyeOff size={18}/>Hide role &amp; ready up</button>
          </div>
        )}
        {chat}
        {error && <p className="error-text" role="alert">{error}</p>}
      </div></main>
    );
  }

  if (round.phase === "clues") {
    const clueCount = Object.keys(round.clues).length;
    const currentId = round.speakingOrder[clueCount];
    const myTurn = currentId === meId || view.hotseatPlayerIds.includes(currentId);
    const lastSpeaker = clueCount === round.speakingOrder.length - 1;
    const clueLabel = view.room.settings.voiceEnabled === false
      ? "Submit clue"
      : lastSpeaker && clueRound >= ROUNDS_PER_MATCH
        ? "Start the vote"
        : lastSpeaker
          ? "Finish round"
          : "Clue spoken";
    const seatRole = view.controlledRoles?.[currentId];
    const peekLabel = seatRole?.role === "imposter"
      ? `IMPOSTER · ${seatRole.hint}`
      : seatRole?.role === "civilian"
        ? `CIVILIAN · ${seatRole.secret.answer}`
        : "";
    return (
      <main className="app-shell"><div className="frame">
        <Brand status={`Speaking round ${clueRound} of ${ROUNDS_PER_MATCH}`} onLeave={leave}/><PhaseBar phase={round.phase}/>
        {voice}
        <div className="glass card">
          <span className="eyebrow">Speaking order · round {clueRound} of {ROUNDS_PER_MATCH}</span>
          <div className="turn-order" style={{marginTop: 12}}>{round.speakingOrder.map((id, index) => <span key={id} className={`turn-chip ${id === currentId ? "active" : ""}`}>{index + 1}. {playerById.get(id)?.name}</span>)}</div>
          {view.me.connection === "remote" && view.privateRole && (
            <p className="muted" style={{marginTop: 14}}>
              {view.privateRole.role === "civilian"
                ? `You are a civilian. Your word is ${view.privateRole.secret.answer}.`
                : `You are an imposter. Your hint is ${view.privateRole.hint}.`}
            </p>
          )}
          <div className="remote-focus"><span className="muted">{myTurn ? "It’s your turn" : "Now giving a clue"}</span><h1 className="display focus-title"><PlayerName view={view} id={currentId}/></h1><p className="muted">One useful clue. Don&apos;t say too much. The vote comes after round {ROUNDS_PER_MATCH}.</p></div>
          {myTurn && view.hotseatPlayerIds.includes(currentId) && peekLabel && (
            <div style={{marginTop: 8}}>
              <button type="button" className="btn btn-secondary full" onClick={() => setPeekWord((value) => !value)}><Eye size={18}/>{peekWord ? "Hide word" : "Click to reveal"}</button>
              {peekWord && <p className="display" style={{fontSize: 28, marginTop: 12, color: seatRole?.role === "imposter" ? "#ff5a5a" : "#7dffc3"}}>{peekLabel}</p>}
            </div>
          )}
          {myTurn ? (
            <form className="stack" onSubmit={(event) => {event.preventDefault(); setPeekWord(false); void act(() => client.clue(credentials, clue.trim() || "Spoken clue", currentId === meId ? undefined : currentId));}}>
              <input className="input" value={clue} onChange={(event) => setClue(event.target.value)} placeholder={view.room.settings.voiceEnabled === false ? "Type your clue…" : "Optional: type your clue for the recap"} maxLength={80}/>
              <button className="btn btn-primary full" disabled={busy || (view.room.settings.voiceEnabled === false && !clue.trim())}><Check size={18}/>{clueLabel}</button>
            </form>
          ) : (
            <div className="waiting-card">
              <Radio size={22}/>
              <span>Waiting for their clue…</span>
              {isHost && playerById.get(currentId)?.connected === false && (
                <button className="btn btn-secondary" disabled={busy} onClick={() => void act(() => client.skipDisconnected(credentials))}>Skip disconnected</button>
              )}
            </div>
          )}
          {clueCount > 0 && <div className="clue-list"><span className="eyebrow">Clues so far</span>{round.speakingOrder.slice(0, clueCount).map((id) => <div className="player-row" key={id}><strong>{playerById.get(id)?.name}</strong><span className="muted clue-text">{round.clues[id]}</span></div>)}</div>}
        </div>
        {chat}
        {error && <p className="error-text" role="alert">{error}</p>}
      </div></main>
    );
  }

  if (round.phase === "round-break") {
    const nextRound = clueRound + 1;
    const remaining = ROUNDS_PER_MATCH - clueRound;
    return (
      <main className="app-shell"><div className="frame">
        <Brand status={`Speaking round ${clueRound} of ${ROUNDS_PER_MATCH}`} onLeave={leave}/><PhaseBar phase={round.phase}/>
        {voice}
        <div className="glass card">
          <span className="eyebrow">Same word</span>
          <h1 className="display section-title">Round {clueRound} is done.</h1>
          <p className="muted">{remaining === 1 ? "One speaking round left, then everyone votes. That vote ends the game." : `${remaining} speaking rounds left, then everyone votes. That vote ends the game.`}</p>
          <button className="btn btn-primary full" style={{marginTop: 22}} disabled={busy} onClick={() => void act(() => client.continueClueRound(credentials))}>Start round {nextRound}</button>
        </div>
        {chat}
        {error && <p className="error-text" role="alert">{error}</p>}
      </div></main>
    );
  }

  if (round.phase === "vote") {
    const pendingVoter = controlledIds.find((id) => !round.votedPlayerIds.includes(id));
    const voterId = pendingVoter ?? meId;
    const voted = !pendingVoter;
    return (
      <main className="app-shell"><div className="frame">
        <Brand status="Vote" onLeave={leave}/><PhaseBar phase={round.phase}/>
        <div className="glass card">
          <span className="eyebrow">Private vote{pendingVoter ? ` · ${playerById.get(voterId)?.name}` : ""}</span>
          <h1 className="display section-title">Who&apos;s faking it?</h1>
          <p className="muted">Choose carefully. One vote each. The tally stays hidden until everyone has voted.</p>
          {voted ? (
            <div className="waiting-card">
              <Vote size={24}/>
              <div><strong>Vote locked</strong><p className="muted">{round.votedPlayerIds.length} of {view.players.length} votes in.</p></div>
              {isHost && <button className="btn btn-secondary" disabled={busy} onClick={() => void act(() => client.skipDisconnected(credentials))}>Skip disconnected</button>}
            </div>
          ) : (
            <div className="vote-grid" style={{marginTop: 22}}>
              {view.players.filter((player) => player._id !== voterId).map((player) => (
                <button className="mode-card vote-card" disabled={busy} key={player._id} onClick={() => void act(() => client.vote(credentials, player._id, voterId === meId ? undefined : voterId))}>
                  <div className="avatar">{player.name[0]?.toUpperCase()}</div>
                  <strong>{player.name}</strong>
                </button>
              ))}
            </div>
          )}
        </div>
        {chat}
        {error && <p className="error-text" role="alert">{error}</p>}
      </div></main>
    );
  }

  if (round.phase === "vote-reveal") {
    const rows = Object.entries(round.votes ?? {}).map(([voterId, targetId]) => ({
      voter: playerById.get(voterId)?.name ?? "Player",
      target: playerById.get(targetId)?.name ?? "Player",
    }));
    const accusedId = round.voteResolution?.accusedPlayerId;
    const accusedName = accusedId ? playerById.get(accusedId)?.name : null;
    return (
      <main className="app-shell"><div className="frame">
        <Brand status="Vote" onLeave={leave}/><PhaseBar phase={round.phase}/>
        <div className="glass card">
          <span className="eyebrow">Votes are in</span>
          <h1 className="display section-title">{round.voteResolution?.tied || !accusedName ? "Nobody has a majority." : `${accusedName} is accused.`}</h1>
          <p className="muted">Look through every ballot, then continue. The last vote does not end the round.</p>
          <VoteBallots rows={rows}/>
          <button className="btn btn-primary full" style={{marginTop: 22}} disabled={busy} onClick={() => void act(() => client.continueAfterVotes(credentials))}>Continue</button>
        </div>
        {chat}
        {error && <p className="error-text" role="alert">{error}</p>}
      </div></main>
    );
  }

  if (round.phase === "guess") {
    const canGuess = view.privateRole?.role === "imposter" || view.hotseatPlayerIds.some((id) => view.controlledRoles?.[id]?.role === "imposter");
    const guessAs = view.privateRole?.role === "imposter" ? meId : view.hotseatPlayerIds.find((id) => view.controlledRoles?.[id]?.role === "imposter");
    const hint = view.privateRole?.role === "imposter"
      ? view.privateRole.hint
      : guessAs
        ? view.controlledRoles?.[guessAs]?.role === "imposter" ? view.controlledRoles[guessAs]!.hint : undefined
        : undefined;
    return (
      <main className="app-shell"><div className="frame">
        <Brand status="Last chance" onLeave={leave}/><PhaseBar phase={round.phase}/>
        <div className="glass card role-card">
          <div>
            <span className="eyebrow">The room found an Imposter</span>
            <h1 className="display role-title">STEAL THE WIN.</h1>
            <p className="muted">{canGuess ? "Name the exact secret word for your team." : "The Imposter team has one chance to guess the word."}</p>
            {hint && <div className="result-word" style={{marginTop: 24}}><span className="muted">Your hint</span><strong>{hint}</strong></div>}
          </div>
          {canGuess ? (
            <form className="stack" onSubmit={(event) => {event.preventDefault(); if (guess.trim()) void act(() => client.guess(credentials, guess.trim(), guessAs === meId ? undefined : guessAs));}}>
              <input className="input" value={guess} onChange={(event) => setGuess(event.target.value)} placeholder="Type the secret word…" maxLength={100} autoFocus/>
              <button className="btn btn-primary full" disabled={busy || !guess.trim()}>Lock in guess</button>
            </form>
          ) : <div className="waiting-card"><Radio size={22}/>Waiting for the Imposters…</div>}
        </div>
        {chat}
        {error && <p className="error-text" role="alert">{error}</p>}
      </div></main>
    );
  }

  const recap = round.recap;
  if (!recap) return null;
  const imposters = view.players.filter((player) => recap.roles[player._id] === "imposter");
  const ballots = Object.entries(recap.votes ?? {}).map(([voterId, targetId]) => ({
    voter: playerById.get(voterId)?.name ?? "Player",
    target: playerById.get(targetId)?.name ?? "Player",
  }));
  const shareRecap = async () => {
    const text = `${recap.result.winner === "imposters" ? "The Imposters escaped" : "The civilians caught them"}! ${imposters.map((player) => player.name).join(" & ")} — ${recap.secret.category}: ${recap.secret.answer} (related hint: ${recap.secret.hint})`;
    if (navigator.share) await navigator.share({ title: "Imposter recap", text });
    else await navigator.clipboard.writeText(text);
  };
  return (
    <main className="app-shell"><div className="frame">
      <Brand status="Game over" onLeave={leave}/><PhaseBar phase={round.phase}/>
      <div className="glass card" style={{textAlign: "center"}}>
        <span className="eyebrow">{recap.result.winner === "imposters" ? "They got away with it" : "Case closed"}</span>
        <h1 className="display gradient-text result-title">{recap.result.winner === "imposters" ? "IMPOSTERS WIN" : "CIVILIANS WIN"}</h1>
        <div className="result-word" style={{marginTop: 9}}><span className="muted">Secret word</span><strong>{recap.secret.answer}</strong></div>
        <div className="result-word" style={{marginTop: 9}}><span className="muted">Category</span><strong>{recap.secret.category}</strong></div>
        <div className="result-word" style={{marginTop: 9}}><span className="muted">Related hint</span><strong>{recap.secret.hint}</strong></div>
        <div className="result-word" style={{marginTop: 9}}><span className="muted">Imposter{imposters.length > 1 ? "s" : ""}</span><strong>{imposters.map((player) => player.name).join(" & ")}</strong></div>
        {recap.result.accusedPlayerId && <div className="result-word" style={{marginTop: 9}}><span className="muted">Accused</span><strong><PlayerName view={view} id={recap.result.accusedPlayerId}/></strong></div>}
        <VoteBallots rows={ballots}/>
        <div className="grid-2" style={{marginTop: 22}}>
          <button className="btn btn-secondary" onClick={shareRecap}><Share2 size={17}/>Share recap</button>
          {isHost ? (
            <button className="btn btn-primary" disabled={busy} onClick={() => void act(() => client.start(credentials))}>
              <RotateCcw size={17}/>New game
            </button>
          ) : (
            <p className="muted waiting-copy">Waiting for the host to start a new game.</p>
          )}
        </div>
        <button className="btn btn-ghost full" style={{marginTop: 8}} onClick={leave}><ArrowLeft size={17}/>Leave room</button>
      </div>
      {chat}
      {error && <p className="error-text" role="alert">{error}</p>}
    </div></main>
  );
}
