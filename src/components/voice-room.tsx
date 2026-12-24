"use client";

import { LiveKitRoom, RoomAudioRenderer, useLocalParticipant, useParticipants } from "@livekit/components-react";
import { Mic, MicOff } from "lucide-react";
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

  const label = mode === "listen" ? "Listening only" : mode === "push" ? "Hold to talk" : "Your mic is open to the room";
  return (
    <section className="voice" aria-label="Voice chat">
      <div><strong>{label}</strong><small>{participants.length} on voice</small></div>
      {mode === "push" ? (
        <button
          type="button"
          className={`btn btn-small ${talking ? "" : "btn-quiet"}`}
          aria-pressed={talking}
          onPointerDown={() => setMic(true)} onPointerUp={() => setMic(false)} onPointerCancel={() => setMic(false)} onPointerLeave={() => setMic(false)}
          onKeyDown={(event) => { if (event.key === " " && !event.repeat) setMic(true); }}
          onKeyUp={(event) => { if (event.key === " ") setMic(false); }}
        >
          {talking ? <Mic size={18} aria-hidden="true"/> : <MicOff size={18} aria-hidden="true"/>}{talking ? "Talking" : "Hold"}
        </button>
      ) : mode === "open" ? (
        <button type="button" className={`btn btn-small ${talking ? "" : "btn-quiet"}`} onClick={() => setMic(!talking)}>
          {talking ? <Mic size={18} aria-hidden="true"/> : <MicOff size={18} aria-hidden="true"/>}{talking ? "Mute" : "Unmute"}
        </button>
      ) : null}
    </section>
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

  if (error) return <p className="voice-note" role="status">Voice chat didn’t connect. You can still use the chat below.</p>;
  if (!credentials) return <p className="voice-note" role="status">Connecting voice chat…</p>;

  return (
    <LiveKitRoom token={credentials.token} serverUrl={credentials.serverUrl} connect audio={effectiveMode !== "listen"} video={false}>
      <RoomAudioRenderer />
      <Controls mode={effectiveMode} />
    </LiveKitRoom>
  );
}
