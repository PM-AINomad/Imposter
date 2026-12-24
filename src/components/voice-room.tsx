"use client";

import { LiveKitRoom, RoomAudioRenderer, useLocalParticipant, useParticipants } from "@livekit/components-react";
import { Mic, MicOff, Radio } from "lucide-react";
import { useEffect, useState } from "react";

export type VoicePreference = "open" | "push" | "listen";

function Controls({ mode }: { mode: VoicePreference }) {
  const { localParticipant } = useLocalParticipant();
  const participants = useParticipants();
  const [talking, setTalking] = useState(mode === "open");

  useEffect(() => {
    const enabled = mode === "open";
    queueMicrotask(() => setTalking(enabled));
    localParticipant.setMicrophoneEnabled(enabled).catch(() => undefined);
  }, [localParticipant, mode]);

  const setMic = (enabled: boolean) => {
    if (mode === "listen") return;
    setTalking(enabled);
    localParticipant.setMicrophoneEnabled(enabled).catch(() => undefined);
  };

  return (
    <div className="glass card" aria-label="Voice controls">
      <div className="player-row">
        <div className="avatar"><Radio size={18}/></div>
        <div className="player-meta"><strong>Room voice</strong><div className="muted" style={{fontSize:12}}>{participants.length} connected · {mode.replace("push","push-to-talk")}</div></div>
        {mode === "push" ? (
          <button className={`btn ${talking ? "btn-lime" : "btn-secondary"}`} onPointerDown={() => setMic(true)} onPointerUp={() => setMic(false)} onPointerCancel={() => setMic(false)}>
            {talking ? <Mic size={17}/> : <MicOff size={17}/>} Hold
          </button>
        ) : (
          <button className={`btn ${talking ? "btn-lime" : "btn-secondary"}`} disabled={mode === "listen"} onClick={() => setMic(!talking)}>
            {talking ? <Mic size={17}/> : <MicOff size={17}/>}
          </button>
        )}
      </div>
    </div>
  );
}

export function VoiceRoom({
  roomId,
  seatToken,
  mode,
}: {
  roomId: string;
  seatToken: string;
  mode: VoicePreference;
}) {
  const [credentials, setCredentials] = useState<{ token: string; serverUrl: string; listenOnly?: boolean }>();
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/livekit-token", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ roomId, seatToken }),
    }).then(async (response) => {
      if (!response.ok) throw new Error((await response.json()).error || "Voice unavailable");
      setCredentials(await response.json());
    }).catch((reason) => setError(reason instanceof Error ? reason.message : "Voice unavailable"));
  }, [roomId, seatToken]);

  const effectiveMode = credentials?.listenOnly ? "listen" : mode;

  if (error) return <p className="muted" role="status">Voice is not connected. Use room chat below to talk.</p>;
  if (!credentials) return <p className="muted">Connecting to room voice…</p>;

  return (
    <LiveKitRoom token={credentials.token} serverUrl={credentials.serverUrl} connect audio={effectiveMode !== "listen"} video={false}>
      <RoomAudioRenderer />
      <Controls mode={effectiveMode} />
    </LiveKitRoom>
  );
}
