"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

import type { RemoteRoomClient, RemoteRoomView, RoomCredentials } from "@/lib/remote-room";

export function RoomChat({
  view,
  client,
  credentials,
  onError,
}: {
  view: RemoteRoomView;
  client: RemoteRoomClient;
  credentials: RoomCredentials;
  onError: (message: string) => void;
}) {
  const [draft, setDraft] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const messages = view.messages ?? [];

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages.length]);

  const send = (event: FormEvent) => {
    event.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setDraft("");
    client.sendMessage(credentials, body).catch((error: unknown) => {
      onError(error instanceof Error ? error.message : "Could not send that message");
    });
  };

  return (
    <section className="chat" aria-label="Room chat">
      <h2 className="subtitle">Chat</h2>
      {messages.length === 0
        ? <p className="chat-empty">Nothing yet. Everyone in the game can read what you write here.</p>
        : (
          <div className="chat-log" role="log" tabIndex={0} ref={log}>
            {messages.map((message) => <p key={message._id}><strong>{message.playerName}</strong>{message.body}</p>)}
          </div>
        )}
      <form className="field-row" onSubmit={send}>
        <input className="input" aria-label="Message" value={draft} maxLength={200} placeholder="Message everyone" autoComplete="off" onChange={(event) => setDraft(event.target.value)}/>
        <button className="btn btn-quiet btn-small" disabled={!draft.trim()} type="submit">Send</button>
      </form>
    </section>
  );
}
