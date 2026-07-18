import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { detectUserIntent, detectAdminIntent } from "@/lib/ai/intentDetector";
import { routeUserIntent, routeAdminIntent } from "@/lib/ai/intentRouter";
import { buildUserContext, buildAdminContext } from "@/lib/ai/contextBuilder";
import { buildUserSystemPrompt, buildAdminSystemPrompt } from "@/lib/ai/prompts";
import { queryGroq } from "@/lib/ai/llmClient";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bymvyalvifgzgljuwltu.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_xBlcwC6HflTNBDAvuP2ZPA_7aKPXS9P";
const supabaseClient = createClient(supabaseUrl, supabaseAnonKey);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { message, history = [], role = "user" } = body;

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    let botResponse = "";

    if (role === "admin") {
      // 1. Authenticate Admin
      const authHeader = req.headers.get("Authorization");
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return NextResponse.json({ error: "Unauthorized access to Admin AI" }, { status: 401 });
      }
      const token = authHeader.substring(7);
      const { data: { user }, error: authErr } = await supabaseClient.auth.getUser(token);
      if (authErr || !user || user.email !== "admin@pgos.com") {
        return NextResponse.json({ error: "Unauthorized access to Admin AI" }, { status: 401 });
      }

      // 2. Intent Detection
      const intent = detectAdminIntent(message);
      if (intent === "unsupported") {
        return NextResponse.json({
          response: "I can only answer questions related to PGOS admin operations."
        });
      }

      // 3. Database Retrieval
      const retrieval = await routeAdminIntent(supabaseClient, intent, message);

      // 4. Context Builder
      const context = buildAdminContext(intent, retrieval.data);
      if (!context) {
        return NextResponse.json({
          response: "I'm unable to retrieve the latest PG information right now. Please try again shortly."
        });
      }

      // 5. System Prompt
      const systemPrompt = buildAdminSystemPrompt(context);

      // 6. Query LLM
      botResponse = await queryGroq(systemPrompt, message, history);
      if (!botResponse) {
        botResponse = "I'm unable to retrieve the latest PG information right now. Please try again shortly.";
      }
    } else {
      // User AI Pipeline
      // 1. Intent Detection
      const intent = detectUserIntent(message);
      if (intent === "unsupported") {
        return NextResponse.json({
          response: "I can only answer questions related to PGOS."
        });
      }

      // 2. Database Retrieval
      const retrieval = await routeUserIntent(supabaseClient, intent, message);

      // 3. Context Builder
      const context = buildUserContext(intent, retrieval.data);
      if (!context) {
        return NextResponse.json({
          response: "I'm unable to retrieve the latest PG information right now. Please try again shortly."
        });
      }

      // 4. System Prompt
      const systemPrompt = buildUserSystemPrompt(context);

      // 5. Query LLM
      botResponse = await queryGroq(systemPrompt, message, history);
      if (!botResponse) {
        botResponse = "I'm unable to retrieve the latest PG information right now. Please try again shortly.";
      }
    }

    return NextResponse.json({ response: botResponse });
  } catch (error: any) {
    console.error("AI Chat API handler error:", error);
    return NextResponse.json({ error: "Failed to process chat response" }, { status: 500 });
  }
}
