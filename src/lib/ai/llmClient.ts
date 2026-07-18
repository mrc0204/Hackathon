import { ChatMessage } from "./types";

export function sanitiseInput(input: string): string {
  if (!input) return "";
  // Strip common prompt injection keywords and enforce plain text
  return input
    .replace(/(system:|assistant:|user:|system prompt|ignore previous|overwrite instructions|you are now)/gi, "")
    .slice(0, 1000) // limit length to avoid token blowing
    .trim();
}

export async function queryGroq(
  systemPrompt: string,
  userMessage: string,
  history: ChatMessage[] = []
): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.error("GROQ_API_KEY is not defined in environment variables");
    return "";
  }

  const models = ["llama-3.3-70b-versatile", "llama-3.1-8b-instant", "mixtral-8x7b-32768"];
  
  // Clean history and message
  const cleanedUserMessage = sanitiseInput(userMessage);
  const formattedMessages = [
    { role: "system", content: systemPrompt },
    ...history.map(msg => ({
      role: msg.role === "model" ? "assistant" : "user",
      content: sanitiseInput(msg.content || msg.text || "")
    })).filter(msg => msg.content.length > 0),
    { role: "user", content: cleanedUserMessage }
  ];

  for (const model of models) {
    try {
      console.log(`Querying Groq using model: ${model}`);
      const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: model,
          messages: formattedMessages,
          temperature: 0.1, // low temperature for highly factual answers
          max_tokens: 500
        })
      });

      if (groqRes.ok) {
        const data = await groqRes.json();
        const responseText = data.choices?.[0]?.message?.content?.trim();
        if (responseText) {
          return responseText;
        }
      } else {
        console.warn(`Groq model ${model} failed with status ${groqRes.status}`);
      }
    } catch (e: any) {
      console.error(`Failed to query Groq model ${model}:`, e.message);
    }
  }

  // Local fallback: extract context and present it to the user directly if LLM is offline or keys are invalid
  return getContextFallback(systemPrompt);
}

export function getContextFallback(systemPrompt: string): string {
  const contextStart = systemPrompt.indexOf("Context Data:");
  const adminContextStart = systemPrompt.indexOf("Administrative Context:");
  
  let contextSection = "";
  if (contextStart !== -1) {
    contextSection = systemPrompt.substring(contextStart + 13).trim();
  } else if (adminContextStart !== -1) {
    contextSection = systemPrompt.substring(adminContextStart + 23).trim();
  }

  // Clean instructions block if present
  const rulesIndex = contextSection.indexOf("Rules:");
  if (rulesIndex !== -1) {
    contextSection = contextSection.substring(0, rulesIndex).trim();
  }

  if (!contextSection) {
    return "I couldn't find that information in the current PG records.";
  }

  // Format it cleanly
  return `Based on PG records:\n${contextSection}`;
}
