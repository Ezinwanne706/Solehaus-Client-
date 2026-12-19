import { authoriseOrder, loadOrder, toPublicOrder } from "@/lib/order-access";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Server-Sent Events. The server watches the order row; the moment the admin endpoint writes
 * PAYMENT_CONFIRMED the new state is pushed to the open page. No customer-side trigger exists.
 */
export async function GET(req: Request, { params }: { params: { ref: string } }) {
  if (!rateLimit(`stream:${clientIp(req)}`, 30, 60_000)) return new Response("Too many requests", { status: 429 });
  const url = new URL(req.url);
  const first = await authoriseOrder(params.ref, { token: url.searchParams.get("t") });
  if (!first) return new Response("Not found", { status: 404 });

  const enc = new TextEncoder();
  let timer: ReturnType<typeof setInterval> | undefined;
  let last = "";

  const stream = new ReadableStream({
    async start(controller) {
      const close = () => {
        if (timer) clearInterval(timer);
        try { controller.close(); } catch {}
      };
      const tick = async () => {
        const o = await loadOrder(params.ref);
        if (!o) return close();
        const stamp = o.updatedAt.toISOString();
        if (stamp !== last) {
          last = stamp;
          controller.enqueue(enc.encode(`event: order\ndata: ${JSON.stringify(await toPublicOrder(o))}\n\n`));
        } else {
          controller.enqueue(enc.encode(`: ping\n\n`));
        }
      };
      req.signal.addEventListener("abort", close);
      await tick();
      timer = setInterval(() => tick().catch(() => {}), 2000);
    },
    cancel() { if (timer) clearInterval(timer); },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive", "X-Accel-Buffering": "no" },
  });
}
