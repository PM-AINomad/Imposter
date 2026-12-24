"use client";

import { ChevronDown, Eye, EyeOff, Plus, Share2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";

import { VoiceRoom, type VoicePreference } from "@/components/voice-room";
import { RoomChat } from "@/components/room-chat";
import { Fruit } from "@/components/fruit";
import { Ballots, Big, Choices, Packs, Queue, Result, RoleSecret, Screen, Token, Verdict, type RoleInfo } from "@/components/table";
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

const VOICE_MODES = [
  { id: "push", label: "Hold to talk", line: "Your mic is off until you hold the button" },
  { id: "open", label: "Open mic", line: "Everyone hears you all the time" },
  { id: "listen", label: "Listen only", line: "Your mic stays off" },
] as const;

function roleInfo(role: PrivateRole, players: RemoteRoomView["players"]): RoleInfo | null {
  if (!role) return null;
  if (role.role === "civilian") return { role: "civilian", category: role.secret.category, word: role.secret.answer };
  return {
    role: "imposter",
    category: role.category,
    word: role.hint,
    team: role.fellowImposterIds.map((id) => players.find((player) => player._id === id)?.name ?? "Unknown player"),
  };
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
  const [toast, setToast] = useState("");

  const notify = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(""), 1800);
  };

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

  const problem = error ? <p className="error" role="alert">{error}</p> : null;

  if (!initialized || (credentials && !view)) {
    return (
      <Screen key="connecting" center onLeave={leave} leaveLabel="Cancel">
        <div className="pass-fruit"><Fruit/></div>
        <h1 className="title">Finding your seat…</h1>
        {problem}
      </Screen>
    );
  }

  if (!credentials || !view) {
    const ready = Boolean(setupName.trim()) && (setupMode === "create" || setupCode.length >= 4);
    return (
      <form onSubmit={connect}>
        <Screen key="connect" onLeave={() => router.push("/")} leaveLabel="Back" actions={<>
          {problem}
          <button className="btn" disabled={busy || !ready}>{busy ? "Connecting…" : setupMode === "create" ? "Create the game" : "Join the game"}</button>
          <button type="button" className="btn btn-text" onClick={() => setSetupMode(setupMode === "create" ? "join" : "create")}>{setupMode === "create" ? "I have a code" : "Start a new game instead"}</button>
        </>}>
          <h1 className="title">{setupMode === "create" ? "Start an online game" : "Join a game"}</h1>
          {setupMode === "join" && (
            <label className="field">Game code
              <input className="input input-code" value={setupCode} onChange={(event) => setSetupCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/gu, "").slice(0, 6))} placeholder="ABC123" maxLength={6} autoCapitalize="characters" autoComplete="off" spellCheck={false}/>
            </label>
          )}
          <label className="field">Your name
            <input className="input" value={setupName} onChange={(event) => setSetupName(event.target.value)} maxLength={30} autoComplete="given-name"/>
          </label>
          <Choices legend="Voice chat" name="voice" value={voiceMode} options={VOICE_MODES} onChange={setVoiceMode}/>
        </Screen>
      </form>
    );
  }

  const meId = view.me._id;
  const round = view.round;
  const isHost = view.isHost || Boolean(credentials.hostToken);
  const playerById = new Map(view.players.map((player) => [player._id, player]));
  const nameOf = (id: string | null) => (id && playerById.get(id)?.name) || "Unknown player";
  const seating = [...view.players].sort((a, b) => a.joinedAt - b.joinedAt || a._id.localeCompare(b._id)).map((player) => player._id);
  const varietyOf = (id: string) => Math.max(0, seating.indexOf(id));
  const controlledIds = [meId, ...view.hotseatPlayerIds];
  const shareRoom = async () => {
    const url = `${window.location.origin}/remote?code=${view.room.code}`;
    const text = `Join my Imposter game: ${view.room.code}`;
    if (navigator.share) await navigator.share({title: "Imposter", text, url});
    else { await navigator.clipboard.writeText(`${text}\n${url}`); notify("Invite copied"); }
  };
  const chat = (
    <RoomChat key="chat" view={view} client={client} credentials={credentials} onError={setError}/>
  );

  if (view.room.phase === "lobby") {
    const settings = view.room.settings;
    const enabledGroups = settings.enabledGroups ?? [];
    const missing = 3 - view.players.length;
    const estimatedImposters = resolveImposterCount(
      settings.imposterCount === "auto" || settings.imposterCount === undefined
        ? "auto"
        : (Math.min(3, Number(settings.imposterCount)) as 1 | 2 | 3),
      Math.max(3, view.players.length),
    );
    const addLocal = () => {
      if (!localName.trim()) return;
      void act(async () => { await client.addHotseat(credentials, localName.trim()); setLocalName(""); });
    };
    return (
      <Screen key="lobby" onLeave={leave} status={`${view.players.length} of 12`} toast={toast} actions={<>
        {problem}
        {isHost
          ? <button className="btn" disabled={busy || missing > 0} onClick={() => void act(() => client.start(credentials))}>{missing > 0 ? `Waiting for ${missing} more` : "Deal the words"}</button>
          : <div className="waiting" role="status"><div><strong>Waiting for the host to start</strong><small>The game opens here by itself.</small></div></div>}
      </>}>
        <div className="invite">
          <div><p>Game code</p><h1 className="code">{view.room.code}</h1></div>
          <button className="btn btn-small" onClick={shareRoom}><Share2 size={18} aria-hidden="true"/>Invite</button>
        </div>
        <div className="lineup">
          {view.players.map((player) => (
            <Token key={player._id} name={player.name} variety={varietyOf(player._id)} note={player._id === meId ? "You" : player.connection === "hotseat" ? "Sharing a phone" : player.connected ? undefined : "Lost connection"}>
              {isHost && player._id !== meId && (
                <button type="button" className="token-remove" aria-label={`Remove ${player.name}`} onClick={() => void act(() => client.removePlayer(credentials, player._id))}><span><X size={16} strokeWidth={3} aria-hidden="true"/></span></button>
              )}
            </Token>
          ))}
          {Array.from({ length: Math.max(0, missing) }, (_, index) => (
            <div className="token is-empty" key={`empty-${index}`} aria-hidden="true"><Fruit variety={view.players.length + index}/><strong>Free seat</strong></div>
          ))}
        </div>
        {isHost && view.players.length < 12 && (
          <form className="section" onSubmit={(event) => { event.preventDefault(); addLocal(); }}>
            <label className="field" htmlFor="local-player">Someone sharing this phone?</label>
            <div className="field-row">
              <input id="local-player" className="input" value={localName} onChange={(event) => setLocalName(event.target.value)} placeholder="Their name" maxLength={30} autoComplete="off"/>
              <button className="btn btn-small" type="submit" disabled={busy || !localName.trim()}><Plus size={20} aria-hidden="true"/>Add</button>
            </div>
          </form>
        )}
        {isHost && (
          <details className="settings">
            <summary>
              <span><strong>Game settings</strong><small>{estimatedImposters} {estimatedImposters === 1 ? "imposter" : "imposters"}, {enabledGroups.length ? `${enabledGroups.length} of ${CONTENT_GROUPS.length}` : "all"} word packs</small></span>
              <ChevronDown size={22} aria-hidden="true"/>
            </summary>
            <div className="settings-body">
              <div className="pair">
                <label className="field">Imposters<select className="input" value={String(settings.imposterCount ?? "auto")} onChange={(event) => void act(() => client.settings(credentials, {imposterCount: event.target.value === "auto" ? "auto" : Number(event.target.value)}))}><option value="auto">Auto</option><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></label>
                <label className="field">Voice chat<select className="input" value={settings.voiceEnabled === false ? "off" : "on"} onChange={(event) => void act(() => client.settings(credentials, {voiceEnabled: event.target.value === "on"}))}><option value="on">On</option><option value="off">Off</option></select></label>
                <label className="field">Hint strength<select className="input" value={settings.difficultyMode ?? "auto"} onChange={(event) => void act(() => client.settings(credentials, {difficultyMode: event.target.value as "auto" | "strong" | "balanced" | "indirect"}))}><option value="auto">Auto</option><option value="strong">Strong</option><option value="balanced">Balanced</option><option value="indirect">Indirect</option></select></label>
                <label className="field">Hint style<select className="input" value={settings.hintPersonality ?? "mixed"} onChange={(event) => void act(() => client.settings(credentials, {hintPersonality: event.target.value as "mixed" | "classic" | "detective" | "sensory" | "storyteller" | "chaotic" | "cryptic"}))}>{HINT_PERSONALITIES.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
              </div>
              <Packs groups={CONTENT_GROUPS} enabled={enabledGroups} onChange={(next) => void act(() => client.settings(credentials, { enabledGroups: next }))}/>
            </div>
          </details>
        )}
        {settings.voiceEnabled !== false && view.me.connection === "remote" && (
          <Choices legend="Your microphone" name="voice" value={voiceMode} options={VOICE_MODES} onChange={(next) => { setVoiceMode(next); void act(() => client.setVoiceMode(credentials, next)); }}/>
        )}
        {chat}
      </Screen>
    );
  }

  if (!round) return null;

  const pendingReveal = controlledIds.find((id) => !round.revealedPlayerIds.includes(id));
  const revealTarget = actingAs && !round.revealedPlayerIds.includes(actingAs) ? actingAs : pendingReveal ?? meId;
  const revealRoleView: PrivateRole =
    revealTarget === meId ? view.privateRole : view.controlledRoles?.[revealTarget] ?? null;
  const joinVoice = view.room.settings.voiceEnabled !== false && view.me.connection === "remote";
  const voice = joinVoice ? <VoiceRoom key="voice" roomId={view.room._id} seatToken={credentials.seatToken} mode={voiceMode}/> : null;
  const clueRound = round.clueRound || 1;
  const roundStatus = `Round ${clueRound} of ${ROUNDS_PER_MATCH}`;
  const skip = isHost && <button className="btn btn-small" disabled={busy} onClick={() => void act(() => client.skipDisconnected(credentials))}>Skip missing players</button>;

  if (round.phase === "reveal") {
    const info = roleInfo(revealRoleView, view.players);
    const passingPhone = revealTarget !== meId;
    if (!pendingReveal) return (
      <Screen key="table" step="ready" onLeave={leave} toast={toast}>
        {voice}
        <h1 className="title">You’re ready</h1>
        <div className="waiting" role="status">
          <div><strong>{round.revealedPlayerIds.length} of {view.players.length} have seen their word</strong><small>We start when everyone has.</small></div>
          {view.players.some((player) => !player.connected && !round.revealedPlayerIds.includes(player._id)) && skip}
        </div>
        {chat}
        {problem}
      </Screen>
    );
    if (!showRole) return (
      <Screen key={`pass-${revealTarget}`} ground="private" center onLeave={leave} actions={<>
        {problem}
        <button className="btn" onClick={() => { setActingAs(revealTarget); setShowRole(true); }}><Eye size={22} aria-hidden="true"/>{passingPhone ? `I’m ${nameOf(revealTarget)}, show me` : "Show my word"}</button>
      </>}>
        <div className="pass-fruit"><Fruit variety={varietyOf(revealTarget)}/></div>
        <p>{passingPhone ? "Pass the phone to" : "Nobody looking? This one’s for"}</p>
        <Big>{nameOf(revealTarget)}</Big>
      </Screen>
    );
    return (
      <Screen key={`role-${revealTarget}`} ground="private" center onLeave={leave} actions={<>
        {problem}
        <button className="btn" disabled={busy || !info} onClick={() => void act(async () => {
          await client.reveal(credentials, revealTarget === meId ? undefined : revealTarget);
          setShowRole(false);
        })}><EyeOff size={22} aria-hidden="true"/>Hide it, I’m ready</button>
      </>}>
        {info ? <RoleSecret info={info}/> : <p role="status">Getting your word…</p>}
      </Screen>
    );
  }

  if (round.phase === "clues") {
    const clueCount = Object.keys(round.clues).length;
    const currentId = round.speakingOrder[clueCount];
    const sharedSeat = view.hotseatPlayerIds.includes(currentId);
    const myTurn = currentId === meId || sharedSeat;
    const lastSpeaker = clueCount === round.speakingOrder.length - 1;
    const typed = view.room.settings.voiceEnabled === false;
    const clueLabel = typed
      ? "Send my clue"
      : lastSpeaker && clueRound >= ROUNDS_PER_MATCH
        ? "Time to vote"
        : lastSpeaker
          ? `Finish round ${clueRound}`
          : "I’ve said my clue";
    // A shared phone shows whoever is speaking; your own phone always shows you.
    const peekRole = sharedSeat ? view.controlledRoles?.[currentId] ?? null : view.privateRole;
    const peekInfo = roleInfo(peekRole, view.players);
    return (
      <Screen key="table" step={`clue-${clueRound}-${clueCount}`} onLeave={leave} status={roundStatus} toast={toast}>
        <Queue people={round.speakingOrder.map((id) => ({ id, name: nameOf(id), variety: varietyOf(id) }))} at={clueCount}/>
        <div className="speaker" key={currentId}>
          <Fruit variety={varietyOf(currentId)}/>
          <Big>{nameOf(currentId)}</Big>
          <p className="lede">{currentId === meId ? "You’re up. One clue, not too obvious." : sharedSeat ? "You’re up. One clue, not too obvious." : "is giving a clue. Listen closely."}</p>
        </div>
        {myTurn ? (
          <form className="section" onSubmit={(event) => {event.preventDefault(); setPeekWord(false); void act(() => client.clue(credentials, clue.trim() || "Spoken clue", currentId === meId ? undefined : currentId));}}>
            <label className="field">{typed ? "Your clue" : "Your clue (typing it is optional)"}
              <input className="input" value={clue} onChange={(event) => setClue(event.target.value)} maxLength={80} autoComplete="off"/>
            </label>
            <button className="btn" disabled={busy || (typed && !clue.trim())}>{clueLabel}</button>
          </form>
        ) : playerById.get(currentId)?.connected === false && (
          <div className="waiting"><div><strong>{nameOf(currentId)} lost connection</strong></div>{skip}</div>
        )}
        {peekInfo && <div className="section">
          {peekWord && <p className="peek"><span>{peekInfo.role === "imposter" ? "You’re an imposter. Your hint:" : "You’re a civilian. The word:"}</span><strong>{peekInfo.word}</strong></p>}
          <button type="button" className="btn btn-quiet" aria-pressed={peekWord} onClick={() => setPeekWord((value) => !value)}>{peekWord ? <EyeOff size={20} aria-hidden="true"/> : <Eye size={20} aria-hidden="true"/>}{peekWord ? "Hide it" : "Forgot? Peek again"}</button>
        </div>}
        {clueCount > 0 && <section><h2 className="subtitle">Clues so far</h2><ul className="clues">{round.speakingOrder.slice(0, clueCount).map((id) => <li key={id}><strong>{nameOf(id)}</strong><span>{round.clues[id]}</span></li>)}</ul></section>}
        {voice}
        {chat}
        {problem}
      </Screen>
    );
  }

  if (round.phase === "round-break") {
    const remaining = ROUNDS_PER_MATCH - clueRound;
    return (
      <Screen key="table" step={`break-${clueRound}`} onLeave={leave} status={roundStatus} toast={toast} actions={
        <button className="btn" disabled={busy} onClick={() => void act(() => client.continueClueRound(credentials))}>Start round {clueRound + 1}</button>
      }>
        <div>
          <h1 className="title">Who sounded off?</h1>
          <p className="lede">Talk it over. {remaining === 1 ? "One more round" : `${remaining} more rounds`} with the same word, then you vote.</p>
        </div>
        <div className="lineup">{round.speakingOrder.map((id) => <Token key={id} name={nameOf(id)} variety={varietyOf(id)}/>)}</div>
        {voice}
        {chat}
        {problem}
      </Screen>
    );
  }

  if (round.phase === "vote") {
    const pendingVoter = controlledIds.find((id) => !round.votedPlayerIds.includes(id));
    if (!pendingVoter) return (
      <Screen key="table" step="voted" onLeave={leave} status="Vote" toast={toast}>
        <h1 className="title">Vote locked in</h1>
        <div className="waiting" role="status">
          <div><strong>{round.votedPlayerIds.length} of {view.players.length} votes in</strong><small>Results show when everyone has voted.</small></div>
          {skip}
        </div>
        {chat}
        {problem}
      </Screen>
    );
    return (
      <Screen key={`vote-${pendingVoter}`} ground="private" onLeave={leave} status="Vote" toast={toast}>
        <div>
          <h1 className="title">{pendingVoter === meId ? "Who’s the imposter?" : `${nameOf(pendingVoter)}, who’s the imposter?`}</h1>
          <p className="lede">{pendingVoter === meId ? "" : `Pass the phone to ${nameOf(pendingVoter)}. `}One tap casts the vote, and it stays secret until everyone is done.</p>
        </div>
        <div className="suspects">
          {view.players.filter((player) => player._id !== pendingVoter).map((player) => (
            <button type="button" disabled={busy} key={player._id} onClick={() => void act(() => client.vote(credentials, player._id, pendingVoter === meId ? undefined : pendingVoter))}><Token name={player.name} variety={varietyOf(player._id)}/></button>
          ))}
        </div>
        {chat}
        {problem}
      </Screen>
    );
  }

  const ballotRows = (votes: Record<string, string> | undefined) =>
    Object.entries(votes ?? {}).map(([voterId, targetId]) => ({ voter: nameOf(voterId), target: nameOf(targetId), variety: varietyOf(targetId) }));

  if (round.phase === "vote-reveal") {
    const accusedId = round.voteResolution?.accusedPlayerId;
    const tied = round.voteResolution?.tied || !accusedId;
    const counts = Object.entries(round.voteResolution?.counts ?? {});
    const most = Math.max(0, ...counts.map(([, count]) => count));
    const pickedIds = tied ? counts.filter(([, count]) => count === most).map(([id]) => id) : [accusedId];
    return (
      <Screen key="table" step="vote-reveal" onLeave={leave} status="Votes are in" toast={toast} actions={
        <button className="btn" disabled={busy} onClick={() => void act(() => client.continueAfterVotes(credentials))}>{tied ? "See who it was" : "Were you right?"}</button>
      }>
        <Verdict picked={pickedIds.map((id) => ({ name: nameOf(id), variety: varietyOf(id) }))}/>
        <Ballots rows={ballotRows(round.votes)}/>
        {chat}
        {problem}
      </Screen>
    );
  }

  if (round.phase === "guess") {
    const guessAs = view.privateRole?.role === "imposter" ? meId : view.hotseatPlayerIds.find((id) => view.controlledRoles?.[id]?.role === "imposter");
    const guessRole = roleInfo(guessAs === meId ? view.privateRole : guessAs ? view.controlledRoles?.[guessAs] ?? null : null, view.players);
    if (!guessAs) return (
      <Screen key="table" step="guess-wait" onLeave={leave} status="Last chance" toast={toast}>
        <div>
          <h1 className="title">You caught one!</h1>
          <p className="lede">The imposters get one guess at the word. If they’re right, they steal the win.</p>
        </div>
        <div className="waiting" role="status"><strong>Waiting for their guess…</strong></div>
        {chat}
        {problem}
      </Screen>
    );
    return (
      <Screen key="table" step="guess" onLeave={leave} status="Last chance" toast={toast}>
        <form className="section" onSubmit={(event) => {event.preventDefault(); if (guess.trim()) void act(() => client.guess(credentials, guess.trim(), guessAs === meId ? undefined : guessAs));}}>
          <div>
            <h1 className="title">Caught! Now steal it.</h1>
            <p className="lede">Guess the exact word and the imposters still win.</p>
          </div>
          {guessRole && <dl className="facts" style={{ margin: 0 }}>
            <div><dt>Category</dt><dd>{guessRole.category}</dd></div>
            <div><dt>Your hint</dt><dd>{guessRole.word}</dd></div>
          </dl>}
          <label className="field">What’s the secret word?
            <input className="input" value={guess} onChange={(event) => setGuess(event.target.value)} maxLength={100} autoFocus autoComplete="off"/>
          </label>
          <button className="btn" disabled={busy || !guess.trim()}>Lock in the guess</button>
        </form>
        {chat}
        {problem}
      </Screen>
    );
  }

  const recap = round.recap;
  if (!recap) return null;
  const imposters = view.players.filter((player) => recap.roles[player._id] === "imposter");
  const shareRecap = async () => {
    const text = `${recap.result.winner === "imposters" ? "The Imposters escaped" : "The civilians caught them"}! ${imposters.map((player) => player.name).join(" & ")}. ${recap.secret.category}: ${recap.secret.answer} (hint: ${recap.secret.hint})`;
    if (navigator.share) await navigator.share({ title: "Imposter recap", text });
    else { await navigator.clipboard.writeText(text); notify("Result copied"); }
  };
  return (
    <Screen key={`recap-${round.number}`} onLeave={leave} toast={toast} actions={<>
      {problem}
      {isHost
        ? <button className="btn" disabled={busy} onClick={() => void act(() => client.start(credentials))}>Play again</button>
        : <div className="waiting" role="status"><strong>Waiting for the host to start another game</strong></div>}
    </>}>
      <Result
        imposters={imposters.map((player) => ({ name: player.name, variety: varietyOf(player._id) }))}
        winner={recap.result.winner}
        reason={recap.result.reason}
        rows={ballotRows(recap.votes)}
        facts={[
          ["The word", recap.secret.answer],
          ["Category", recap.secret.category],
          ["Their hint", recap.secret.hint],
          ...(recap.result.accusedPlayerId ? [["You picked", nameOf(recap.result.accusedPlayerId)] as [string, string]] : []),
        ]}
      />
      <button className="btn btn-quiet btn-small" onClick={shareRecap}><Share2 size={18} aria-hidden="true"/>Share result</button>
      {chat}
    </Screen>
  );
}
