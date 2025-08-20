// app/api/polls/[id]/stream/route.ts
import { getPoll, subscribe } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const poll = getPoll(params.id);
  if (!poll) return new Response("Not found", { status: 404 });

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // Send current state immediately
      controller.enqueue(encoder.encode(`data: ${JSON.stringify(poll)}\n\n`));

      // Subscribe to updates
      const unsub = subscribe(params.id, (p) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(p)}\n\n`));
      });

      // Keep-alive ping every 30s
      const keepAlive = setInterval(() => {
        controller.enqueue(encoder.encode(`: ping\n\n`));
      }, 30000);

      // Cleanup when client disconnects
      // @ts-ignore - oncancel exists in this context
      controller.oncancel = () => {
        clearInterval(keepAlive);
        unsub();
      };
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
