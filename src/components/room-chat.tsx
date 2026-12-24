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
  const end = useRef<HTMLDivElement>(null);
  const messages = view.messages ?? [];

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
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
    <section className="glass card room-chat" aria-label="Room chat">
      <span className="eyebrow">Room chat</span>
      <div className="chat-log">
        {messages.length === 0 ? (
          <p className="muted">Talk here while you play. Everyone in the room can read it.</p>
        ) : (
          messages.map((message) => (
            <p key={message._id}>
              <strong>{message.playerName}</strong>
              <span>{message.body}</span>
            </p>
          ))
        )}
        <div ref={end} />
      </div>
      <form className="chat-form" onSubmit={send}>
        <input
          className="input"
          value={draft}
          maxLength={200}
          placeholder="Message the room"
          onChange={(event) => setDraft(event.target.value)}
        />
        <button className="btn btn-secondary" disabled={!draft.trim()} type="submit">
          Send
        </button>
      </form>
    </section>
  );
}
