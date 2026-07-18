import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth, getAuthenticatedClient } from "@/lib/copilot/auth/verifier";
import { runAgentPlannerStream } from "@/lib/copilot/planner/agent";

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate Admin Session
    const authHeader = req.headers.get("Authorization");
    const isAuthorized = await verifyAdminAuth(authHeader);

    console.log(`[COPILOT AUTH] Verification: ${isAuthorized}`);

    if (!isAuthorized) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access to PG Copilot API" },
        { status: 401 }
      );
    }

    // 2. Instantiate Authenticated Client
    const client = getAuthenticatedClient(authHeader);

    // 3. Parse Parameters
    const { message, action, history } = await req.json();
    console.log(`[COPILOT API] Request: ${JSON.stringify({ message, action: action?.type, hasHistory: !!history })}`);

    if (!message && !action) {
      return NextResponse.json(
        { success: false, error: "Message or Action parameter is required" },
        { status: 400 }
      );
    }

    // 4. Return Server Sent Events (SSE) Stream
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          console.log("[COPILOT API] Starting response stream...");
          const plannerGenerator = runAgentPlannerStream(client, message || "", action, history);
          
          for await (const chunk of plannerGenerator) {
            controller.enqueue(encoder.encode(JSON.stringify(chunk) + "\n"));
          }
          console.log("[COPILOT API] Stream finished successfully.");
        } catch (err: any) {
          console.error("[COPILOT API] Stream generation error:", err.message);
          controller.enqueue(
            encoder.encode(
              JSON.stringify({
                done: true,
                data: {
                  success: false,
                  type: "error",
                  response: `Stream error: ${err.message}`,
                  actions: [],
                  metadata: {}
                }
              }) + "\n"
            )
          );
        } finally {
          controller.close();
        }
      }
    });

    return new NextResponse(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive"
      }
    });
  } catch (err: any) {
    console.error("API /api/copilot/chat error:", err.message);
    return NextResponse.json(
      { success: false, error: `Internal Server Error: ${err.message}` },
      { status: 500 }
    );
  }
}
export const dynamic = "force-dynamic";
