import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  rooms: defineTable({
    code: v.string(),
    hostToken: v.string(),
    hostPlayerId: v.optional(v.id("players")),
    /** No longer written. Kept so rooms made before it was removed stay valid. */
    currentStrength: v.optional(v.string()),
    phase: v.string(),
    settings: v.any(),
    usedWordIds: v.array(v.string()),
    /** No longer written, as above. */
    recentCategoryIds: v.optional(v.array(v.string())),
    round: v.optional(v.any()),
    updatedAt: v.number(),
  }).index("by_code", ["code"]),
  players: defineTable({
    roomId: v.id("rooms"),
    seatToken: v.string(),
    name: v.string(),
    connection: v.union(v.literal("remote"), v.literal("hotseat")),
    voiceMode: v.union(v.literal("open"), v.literal("push"), v.literal("listen")),
    connected: v.boolean(),
    /** No longer written, as above. */
    sessionSignals: v.optional(v.array(v.union(v.literal("caught"), v.literal("won")))),
    joinedAt: v.number(),
    controllerSeatToken: v.optional(v.string()),
    deviceId: v.optional(v.string()),
  })
    .index("by_room", ["roomId"])
    .index("by_seat", ["seatToken"])
    .index("by_room_seat", ["roomId", "seatToken"])
    .index("by_room_device", ["roomId", "deviceId"]),
  messages: defineTable({
    roomId: v.id("rooms"),
    playerId: v.id("players"),
    playerName: v.string(),
    body: v.string(),
    createdAt: v.number(),
  }).index("by_room", ["roomId", "createdAt"]),
});
