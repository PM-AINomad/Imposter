import { AccessToken } from "livekit-server-sdk";
import { ConvexHttpClient } from "convex/browser";
import { NextRequest, NextResponse } from "next/server";

import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { roomId?: string; seatToken?: string };
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const livekitUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL;
  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;

  if (!apiKey || !apiSecret || !livekitUrl) {
    return NextResponse.json({ error: "Voice is not configured" }, { status: 503 });
  }
  if (!convexUrl || !body.roomId || !body.seatToken) {
    return NextResponse.json({ error: "Invalid room request" }, { status: 400 });
  }

  const convex = new ConvexHttpClient(convexUrl);
  const grant = (await convex.query(api.game.voiceGrant, {
    roomId: body.roomId as Id<"rooms">,
    seatToken: body.seatToken,
  })) as {
    roomName: string;
    identity: string;
    name: string;
    canPublish: boolean;
  };

  const token = new AccessToken(apiKey, apiSecret, {
    identity: grant.identity.slice(0, 64),
    name: grant.name.slice(0, 40),
    ttl: "2h",
  });
  token.addGrant({
    roomJoin: true,
    room: grant.roomName.slice(0, 64),
    canPublish: grant.canPublish,
    canSubscribe: true,
  });
  return NextResponse.json({
    token: await token.toJwt(),
    serverUrl: livekitUrl,
    listenOnly: !grant.canPublish,
  });
}
