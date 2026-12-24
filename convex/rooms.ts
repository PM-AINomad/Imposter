import { mutation, query } from "./_generated/server";
import { v, type GenericId } from "convex/values";

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const roomCode = () => Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
const voiceModeValidator = v.union(v.literal("open"), v.literal("push"), v.literal("listen"));
const connectionValidator = v.union(v.literal("remote"), v.literal("hotseat"));

function requireToken(value: string, label: string): string {
  const token = value.trim();
  if (token.length < 16 || token.length > 256) {
    throw new Error(`${label} must be between 16 and 256 characters`);
  }
  return token;
}

function randomSeatToken(): string {
  const bytes = Array.from({ length: 48 }, () => Math.floor(Math.random() * 16).toString(16));
  return bytes.join("");
}

function publicRound(round: unknown): unknown {
  if (!round || typeof round !== "object") return undefined;
  const value = round as Record<string, unknown>;
  const isRecap = value.phase === "recap";
  const resolution =
    value.voteResolution && typeof value.voteResolution === "object"
      ? (value.voteResolution as Record<string, unknown>)
      : null;
  const result =
    isRecap && value.result && typeof value.result === "object"
      ? (value.result as Record<string, unknown>)
      : null;
  return {
    number: value.number,
    phase: value.phase,
    speakingOrder: value.speakingOrder,
    revealedBy: value.revealedBy,
    clues: value.clues,
    votedPlayerIds:
      value.votes && typeof value.votes === "object"
        ? Object.keys(value.votes)
        : [],
    voteResolution: resolution
      ? {
          counts: resolution.counts,
          accusedPlayerId: resolution.accusedPlayerId,
          tied: resolution.tied,
        }
      : null,
    result: result
      ? {
          winner: result.winner,
          reason: result.reason,
          accusedPlayerId: result.accusedPlayerId,
        }
      : null,
    rematchRequestedBy: value.rematchRequestedBy,
  };
}

function mapDifficultyMode(mode: unknown): "auto" | "strong" | "balanced" | "indirect" {
  if (mode === "easy" || mode === "strong") return "strong";
  if (mode === "hard" || mode === "indirect") return "indirect";
  if (mode === "balanced") return "balanced";
  if (mode === "auto") return "auto";
  throw new Error("Invalid difficulty mode");
}

function nextHostPlayerId(
  players: Array<{
    _id: GenericId<"players">;
    connected: boolean;
    joinedAt: number;
    controllerSeatToken?: string;
  }>,
  exceptId: GenericId<"players">,
): GenericId<"players"> | undefined {
  return players
    .filter(
      (player) =>
        player._id !== exceptId &&
        player.connected &&
        !player.controllerSeatToken,
    )
    .sort((a, b) => a.joinedAt - b.joinedAt)[0]?._id;
}

export const create = mutation({
  args: {
    hostToken: v.string(),
    seatToken: v.string(),
    name: v.string(),
    connection: connectionValidator,
    voiceMode: v.optional(voiceModeValidator),
    deviceId: v.optional(v.string()),
    currentStrength: v.optional(v.union(v.literal("strong"), v.literal("balanced"), v.literal("indirect"))),
    hintSignals: v.optional(v.array(v.union(v.literal("caught"), v.literal("won")))),
  },
  handler: async (ctx, args) => {
    const hostToken = requireToken(args.hostToken, "Host token");
    const seatToken = requireToken(args.seatToken, "Seat token");
    const name = args.name.trim().slice(0, 30);
    if (!name) throw new Error("Name is required");
    const deviceId = args.deviceId?.trim() || undefined;
    const hintSignals = (args.hintSignals ?? []).slice(-12);
    let code = roomCode();
    while (await ctx.db.query("rooms").withIndex("by_code", q => q.eq("code", code)).unique()) code = roomCode();
    const roomId = await ctx.db.insert("rooms", {
      code, hostToken, phase: "lobby", usedWordIds: [], recentCategoryIds: [],
      currentStrength: args.currentStrength ?? "balanced",
      settings: {
        imposterCount: "auto",
        hintPersonality: "mixed",
        difficultyMode: "auto",
        voiceEnabled: true,
        enabledGroups: [],
      },
      updatedAt: Date.now(),
    });
    const playerId = await ctx.db.insert("players", {
      roomId, seatToken, name, connection: args.connection,
      voiceMode: args.voiceMode ?? "push",
      connected: true,
      sessionSignals: hintSignals,
      joinedAt: Date.now(),
      ...(deviceId ? { deviceId } : {}),
    });
    await ctx.db.patch(roomId, { hostPlayerId: playerId, updatedAt: Date.now() });
    return { roomId, playerId, code };
  },
});

export const join = mutation({
  args: {
    code: v.string(),
    seatToken: v.string(),
    name: v.string(),
    connection: v.optional(connectionValidator),
    voiceMode: v.optional(voiceModeValidator),
    deviceId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const seatToken = requireToken(args.seatToken, "Seat token");
    const room = await ctx.db.query("rooms").withIndex("by_code", q => q.eq("code", args.code.toUpperCase())).unique();
    if (!room) throw new Error("Room is unavailable");
    const roomPlayers = await ctx.db
      .query("players")
      .withIndex("by_room", q => q.eq("roomId", room._id))
      .collect();
    const deviceId = args.deviceId?.trim() || undefined;
    const existing =
      roomPlayers.find(player => player.seatToken === seatToken) ??
      (deviceId ? roomPlayers.find(player => player.deviceId === deviceId) : undefined);
    if (existing) {
      const previousSeat = existing.seatToken;
      await ctx.db.patch(existing._id, {
        connected: true,
        seatToken,
        ...(deviceId ? { deviceId } : {}),
        ...(args.voiceMode ? { voiceMode: args.voiceMode } : {}),
      });
      if (previousSeat !== seatToken) {
        await Promise.all(
          roomPlayers
            .filter(player => player.controllerSeatToken === previousSeat)
            .map(player => ctx.db.patch(player._id, { controllerSeatToken: seatToken })),
        );
      }
      return { roomId: room._id, playerId: existing._id };
    }
    if (room.phase !== "lobby") throw new Error("Room is unavailable");
    const name = args.name.trim().slice(0, 30);
    if (!name) throw new Error("Name is required");
    if (roomPlayers.length >= 12) throw new Error("Room is full");
    const playerId = await ctx.db.insert("players", {
      roomId: room._id,
      seatToken,
      name,
      connection: args.connection ?? "remote",
      voiceMode: args.voiceMode ?? "push",
      connected: true,
      sessionSignals: [],
      joinedAt: Date.now(),
      ...(deviceId ? { deviceId } : {}),
    });
    return { roomId: room._id, playerId };
  },
});

export const addHotseat = mutation({
  args: {
    roomId: v.id("rooms"),
    hostToken: v.string(),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const hostToken = requireToken(args.hostToken, "Host token");
    const room = await ctx.db.get(args.roomId);
    if (!room || room.hostToken !== hostToken || room.phase !== "lobby") {
      throw new Error("Host access required");
    }
    const name = args.name.trim().slice(0, 30);
    if (!name) throw new Error("Name is required");
    const players = await ctx.db.query("players").withIndex("by_room", q => q.eq("roomId", room._id)).collect();
    if (players.length >= 12) throw new Error("Room is full");
    const hostPlayer =
      (room.hostPlayerId ? players.find(player => player._id === room.hostPlayerId) : undefined) ??
      players.slice().sort((a, b) => a.joinedAt - b.joinedAt)[0];
    if (!hostPlayer) throw new Error("Host access required");
    let seatToken = randomSeatToken();
    while (players.some(player => player.seatToken === seatToken)) seatToken = randomSeatToken();
    const playerId = await ctx.db.insert("players", {
      roomId: room._id,
      seatToken,
      name,
      connection: "hotseat",
      voiceMode: "listen",
      connected: true,
      sessionSignals: [],
      joinedAt: Date.now(),
      controllerSeatToken: hostPlayer.seatToken,
    });
    await ctx.db.patch(room._id, { updatedAt: Date.now() });
    return { playerId };
  },
});

export const removePlayer = mutation({
  args: {
    roomId: v.id("rooms"),
    hostToken: v.string(),
    playerId: v.id("players"),
  },
  handler: async (ctx, args) => {
    const hostToken = requireToken(args.hostToken, "Host token");
    const room = await ctx.db.get(args.roomId);
    if (!room || room.hostToken !== hostToken || room.phase !== "lobby") {
      throw new Error("Host access required");
    }
    const players = await ctx.db.query("players").withIndex("by_room", q => q.eq("roomId", room._id)).collect();
    const target = players.find(player => player._id === args.playerId);
    if (!target) throw new Error("Player not found");
    const isHostPlayer = room.hostPlayerId === target._id;
    if (isHostPlayer) throw new Error("Cannot remove yourself");
    if (players.length <= 1) throw new Error("Room cannot be empty");
    const controlled = players.filter(
      player => player.controllerSeatToken && player.controllerSeatToken === target.seatToken,
    );
    await Promise.all([target, ...controlled].map(player => ctx.db.delete(player._id)));
    await ctx.db.patch(room._id, { updatedAt: Date.now() });
  },
});

export const setVoiceMode = mutation({
  args: {
    roomId: v.id("rooms"),
    seatToken: v.string(),
    voiceMode: voiceModeValidator,
  },
  handler: async (ctx, args) => {
    const seatToken = requireToken(args.seatToken, "Seat token");
    const room = await ctx.db.get(args.roomId);
    if (!room) throw new Error("Room is unavailable");
    const players = await ctx.db.query("players").withIndex("by_room", q => q.eq("roomId", room._id)).collect();
    const player = players.find(candidate => candidate.seatToken === seatToken);
    if (!player) throw new Error("Seat access required");
    await ctx.db.patch(player._id, { voiceMode: args.voiceMode });
    await ctx.db.patch(room._id, { updatedAt: Date.now() });
  },
});

export const leave = mutation({
  args: {
    roomId: v.id("rooms"),
    seatToken: v.string(),
  },
  handler: async (ctx, args) => {
    const seatToken = requireToken(args.seatToken, "Seat token");
    const room = await ctx.db.get(args.roomId);
    if (!room) throw new Error("Room is unavailable");
    const players = await ctx.db.query("players").withIndex("by_room", q => q.eq("roomId", room._id)).collect();
    const player = players.find(candidate => candidate.seatToken === seatToken);
    if (!player) throw new Error("Seat access required");
    const controlled = players.filter(
      candidate => candidate.controllerSeatToken && candidate.controllerSeatToken === player.seatToken,
    );
    const wasHost = room.hostPlayerId === player._id;
    const hostPlayerId = wasHost
      ? nextHostPlayerId(
          players.filter(candidate => candidate._id !== player._id && !controlled.some(child => child._id === candidate._id)),
          player._id,
        )
      : room.hostPlayerId;

    if (room.phase === "lobby") {
      await Promise.all([player, ...controlled].map(candidate => ctx.db.delete(candidate._id)));
    } else {
      await ctx.db.patch(player._id, { connected: false });
      await Promise.all(controlled.map(candidate => ctx.db.patch(candidate._id, { connected: false })));
    }

    await ctx.db.patch(room._id, {
      ...(wasHost && hostPlayerId ? { hostPlayerId } : {}),
      updatedAt: Date.now(),
    });
  },
});

export const byCode = query({
  args: { code: v.string() },
  handler: async (ctx, { code }) => {
    const room = await ctx.db.query("rooms").withIndex("by_code", q => q.eq("code", code.toUpperCase())).unique();
    if (!room) return null;
    const players = await ctx.db.query("players").withIndex("by_room", q => q.eq("roomId", room._id)).collect();
    return {
      room: {
        _id: room._id,
        _creationTime: room._creationTime,
        code: room.code,
        phase: room.phase,
        settings: room.settings,
        updatedAt: room.updatedAt,
        round: publicRound(room.round),
      },
      players: players.map(player => ({
        _id: player._id,
        _creationTime: player._creationTime,
        roomId: player.roomId,
        name: player.name,
        connection: player.connection,
        voiceMode: player.voiceMode,
        connected: player.connected,
        joinedAt: player.joinedAt,
      })),
    };
  },
});

export const updateSettings = mutation({
  args: { roomId: v.id("rooms"), hostToken: v.string(), settings: v.any() },
  handler: async (ctx, args) => {
    const room = await ctx.db.get(args.roomId);
    const hostToken = requireToken(args.hostToken, "Host token");
    if (!room || room.hostToken !== hostToken || room.phase !== "lobby") throw new Error("Host access required");
    if (!args.settings || typeof args.settings !== "object" || Array.isArray(args.settings)) {
      throw new Error("Invalid settings");
    }
    const next = { ...room.settings } as Record<string, unknown>;
    const settings = args.settings as Record<string, unknown>;
    if ("imposterCount" in settings) {
      const count = settings.imposterCount;
      if (count !== "auto" && (!Number.isInteger(count) || Number(count) < 1 || Number(count) > 3)) {
        throw new Error("Invalid imposter count");
      }
      next.imposterCount = count;
    }
    if ("hintPersonality" in settings) {
      const allowed = ["mixed", "classic", "detective", "sensory", "storyteller", "chaotic", "cryptic"];
      if (typeof settings.hintPersonality !== "string" || !allowed.includes(settings.hintPersonality)) {
        throw new Error("Invalid hint personality");
      }
      next.hintPersonality = settings.hintPersonality;
    }
    if ("difficultyMode" in settings) {
      next.difficultyMode = mapDifficultyMode(settings.difficultyMode);
    }
    if ("voiceEnabled" in settings) {
      if (typeof settings.voiceEnabled !== "boolean") throw new Error("Invalid voice setting");
      next.voiceEnabled = settings.voiceEnabled;
    }
    if ("enabledGroups" in settings) {
      if (
        !Array.isArray(settings.enabledGroups) ||
        settings.enabledGroups.some(group => typeof group !== "string")
      ) {
        throw new Error("Invalid category groups");
      }
      next.enabledGroups = (settings.enabledGroups as string[])
        .map(group => group.trim())
        .filter(Boolean);
    }
    await ctx.db.patch(room._id, { settings: next, updatedAt: Date.now() });
  },
});
