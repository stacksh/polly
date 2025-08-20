// app/api/polls/[id]/route.ts
import { getPoll } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const poll = getPoll(params.id);
  if (!poll) return new Response(JSON.stringify({ error: "Not found" }), { status: 404 });
  return new Response(JSON.stringify(poll), { status: 200 });
}
