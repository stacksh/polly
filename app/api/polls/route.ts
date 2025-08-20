// app/api/polls/route.ts
import { createPoll } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { question, options } = await req.json();
    if (!question || !Array.isArray(options)) {
      return new Response(JSON.stringify({ error: "Invalid body" }), { status: 400 });
    }
    const poll = createPoll(question, options);
    return new Response(JSON.stringify({ id: poll.id }), { status: 201 });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message }), { status: 400 });
  }
}
