import { loadHintMemory } from "./career";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

const asRoomId = (id: string) => id as Id<"rooms">;
const asPlayerId = (id: string) => id as Id<"players">;

export interface RoomCredentials {
  roomId: string;
  playerId: string;
  code: string;
  seatToken: string;
  hostToken?: string;
  deviceId?: string;
}

export interface RemotePlayer {
  _id: string;
  name: string;
  connection: "remote" | "hotseat";
  voiceMode: "open" | "push" | "listen";
  connected: boolean;
  joinedAt: number;
}

export interface RoomMessage {
  _id: string;
  playerId: string;
  playerName: string;
  body: string;
  createdAt: number;
}

export interface RemoteRound {
  number: number;
  phase: "reveal" | "clues" | "round-break" | "vote" | "vote-reveal" | "guess" | "recap";
  speakingOrder: string[];
  revealedPlayerIds: string[];
  clueRound: number;
  clues: Record<string, string>;
  votedPlayerIds: string[];
  votes: Record<string, string>;
  matchScore: { civilians: number; imposters: number };
  voteResolution: {
    counts: Record<string, number>;
    accusedPlayerId: string | null;
    tied: boolean;
  } | null;
  rematchRequestedBy: string[];
  recap: {
    secret: { answer: string; category: string; hint: string; personality: string; strength: string };
    roles: Record<string, "civilian" | "imposter">;
    votes: Record<string, string>;
    result: {
      winner: "civilians" | "imposters";
      reason: "vote-tie" | "civilian-accused" | "correct-guess" | "incorrect-guess";
      accusedPlayerId: string | null;
      guessedAnswer: string | null;
      correctAnswer: string;
    };
  } | null;
}

export interface RemoteRoomView {
  room: {
    _id: string;
    code: string;
    phase: "lobby" | RemoteRound["phase"];
    settings: {
      voiceEnabled?: boolean;
      imposterCount?: "auto" | number;
      hintPersonality?: string;
      difficultyMode?: string;
      enabledGroups?: string[];
    };
  };
  players: RemotePlayer[];
  me: RemotePlayer;
  round: RemoteRound | null;
  privateRole:
    | { role: "civilian"; secret: { answer: string; category: string } }
    | { role: "imposter"; category: string; hint: string; personality: string; strength: string; fellowImposterIds: string[] }
    | null;
  controlledRoles: Record<
    string,
    | { role: "civilian"; secret: { answer: string; category: string } }
    | { role: "imposter"; category: string; hint: string; personality: string; strength: string; fellowImposterIds: string[] }
    | null
  >;
  isHost: boolean;
  hostToken?: string;
  hotseatPlayerIds: string[];
  messages: RoomMessage[];
}

export interface RemoteSettings {
  imposterCount?: "auto" | number;
  hintPersonality?: "mixed" | "classic" | "detective" | "sensory" | "storyteller" | "chaotic" | "cryptic";
  difficultyMode?: "auto" | "strong" | "balanced" | "indirect";
  voiceEnabled?: boolean;
  enabledGroups?: string[];
}

export type VoiceMode = "open" | "push" | "listen";

const token = () => {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
};

export function getDeviceId(): string {
  const key = "imposter-device-id";
  try {
    const existing = localStorage.getItem(key);
    if (existing && existing.length >= 16) return existing;
    const next = token();
    localStorage.setItem(key, next);
    return next;
  } catch {
    return token();
  }
}

export class RemoteRoomClient {
  private readonly client: ConvexHttpClient;

  constructor(url = process.env.NEXT_PUBLIC_CONVEX_URL) {
    if (!url) throw new Error("Remote rooms are not configured");
    this.client = new ConvexHttpClient(url);
  }

  async create(
    name: string,
    connection: "remote" | "hotseat",
    voiceMode: VoiceMode = "push",
  ): Promise<RoomCredentials> {
    const hostToken = token();
    const seatToken = token();
    const deviceId = getDeviceId();
    const memory = loadHintMemory();
    const created = (await this.client.mutation(api.rooms.create, {
      hostToken,
      seatToken,
      name,
      connection,
      voiceMode,
      deviceId,
      currentStrength: memory.strength,
      hintSignals: memory.signals,
    })) as { roomId: string; playerId: string; code: string };
    return { ...created, hostToken, seatToken, deviceId };
  }

  async join(code: string, name: string, voiceMode: VoiceMode = "push"): Promise<RoomCredentials> {
    const seatToken = token();
    const deviceId = getDeviceId();
    const joined = (await this.client.mutation(api.rooms.join, {
      code,
      seatToken,
      name,
      connection: "remote",
      voiceMode,
      deviceId,
    })) as { roomId: string; playerId: string };
    return { ...joined, code: code.toUpperCase(), seatToken, deviceId };
  }

  async view(credentials: RoomCredentials): Promise<RemoteRoomView> {
    return (await this.client.query(api.game.view, {
      roomId: asRoomId(credentials.roomId),
      seatToken: credentials.seatToken,
      hostToken: credentials.hostToken,
    })) as RemoteRoomView;
  }

  settings(credentials: RoomCredentials, settings: RemoteSettings) {
    if (!credentials.hostToken) throw new Error("Only the host can change settings");
    return this.client.mutation(api.rooms.updateSettings, {
      roomId: asRoomId(credentials.roomId),
      hostToken: credentials.hostToken,
      settings,
    });
  }

  addHotseat(credentials: RoomCredentials, name: string) {
    if (!credentials.hostToken) throw new Error("Only the host can add local players");
    return this.client.mutation(api.rooms.addHotseat, {
      roomId: asRoomId(credentials.roomId),
      hostToken: credentials.hostToken,
      name,
    });
  }

  removePlayer(credentials: RoomCredentials, playerId: string) {
    if (!credentials.hostToken) throw new Error("Only the host can remove players");
    return this.client.mutation(api.rooms.removePlayer, {
      roomId: asRoomId(credentials.roomId),
      hostToken: credentials.hostToken,
      playerId: asPlayerId(playerId),
    });
  }

  setVoiceMode(credentials: RoomCredentials, voiceMode: VoiceMode) {
    return this.client.mutation(api.rooms.setVoiceMode, {
      roomId: asRoomId(credentials.roomId),
      seatToken: credentials.seatToken,
      voiceMode,
    });
  }

  leave(credentials: RoomCredentials) {
    return this.client.mutation(api.rooms.leave, {
      roomId: asRoomId(credentials.roomId),
      seatToken: credentials.seatToken,
    });
  }

  start(credentials: RoomCredentials) {
    if (!credentials.hostToken) throw new Error("Only the host can start");
    return this.client.mutation(api.game.startRound, {
      roomId: asRoomId(credentials.roomId),
      hostToken: credentials.hostToken,
    });
  }

  reveal(credentials: RoomCredentials, onBehalfOf?: string) {
    return this.client.mutation(api.game.revealRole, {
      roomId: asRoomId(credentials.roomId),
      seatToken: credentials.seatToken,
      onBehalfOf: onBehalfOf ? asPlayerId(onBehalfOf) : undefined,
    });
  }

  clue(credentials: RoomCredentials, clue: string, onBehalfOf?: string) {
    return this.client.mutation(api.game.submitClue, {
      roomId: asRoomId(credentials.roomId),
      seatToken: credentials.seatToken,
      clue,
      onBehalfOf: onBehalfOf ? asPlayerId(onBehalfOf) : undefined,
    });
  }

  continueClueRound(credentials: RoomCredentials) {
    return this.client.mutation(api.game.continueClueRound, {
      roomId: asRoomId(credentials.roomId),
      seatToken: credentials.seatToken,
    });
  }

  vote(credentials: RoomCredentials, targetPlayerId: string, onBehalfOf?: string) {
    return this.client.mutation(api.game.castVote, {
      roomId: asRoomId(credentials.roomId),
      seatToken: credentials.seatToken,
      targetPlayerId: asPlayerId(targetPlayerId),
      onBehalfOf: onBehalfOf ? asPlayerId(onBehalfOf) : undefined,
    });
  }

  continueAfterVotes(credentials: RoomCredentials) {
    return this.client.mutation(api.game.continueAfterVotes, {
      roomId: asRoomId(credentials.roomId),
      seatToken: credentials.seatToken,
    });
  }

  sendMessage(credentials: RoomCredentials, body: string) {
    return this.client.mutation(api.game.sendMessage, {
      roomId: asRoomId(credentials.roomId),
      seatToken: credentials.seatToken,
      body,
    });
  }

  guess(credentials: RoomCredentials, guess: string, onBehalfOf?: string) {
    return this.client.mutation(api.game.submitGuess, {
      roomId: asRoomId(credentials.roomId),
      seatToken: credentials.seatToken,
      guess,
      onBehalfOf: onBehalfOf ? asPlayerId(onBehalfOf) : undefined,
    });
  }

  rematch(credentials: RoomCredentials, onBehalfOf?: string) {
    return this.client.mutation(api.game.requestRematch, {
      roomId: asRoomId(credentials.roomId),
      seatToken: credentials.seatToken,
      onBehalfOf: onBehalfOf ? asPlayerId(onBehalfOf) : undefined,
    });
  }

  skipDisconnected(credentials: RoomCredentials) {
    if (!credentials.hostToken) throw new Error("Only the host can skip");
    return this.client.mutation(api.game.skipDisconnected, {
      roomId: asRoomId(credentials.roomId),
      hostToken: credentials.hostToken,
    });
  }
}
