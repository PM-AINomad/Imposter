import { VERSION } from "@/lib/version";

/** Built once per deployment, so an open copy of the game can tell it is out of date. */
export const dynamic = "force-static";

export function GET() {
  return Response.json({ version: VERSION });
}
