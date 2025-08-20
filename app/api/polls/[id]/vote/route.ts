// app/api/polls/[id]/vote/route.ts
import { vote } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { index } = await req.json();
    const updated = vote(params.id, index);
    return new Response(JSON.stringify(updated), { status: 200 });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message }), { status: 400 });
  }
}
