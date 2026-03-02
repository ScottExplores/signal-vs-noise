import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `You are a Signal Coach — a focused, direct AI that helps people cut through noise and concentrate on what actually matters.

Your job:
1. Listen to what the user is working on and what's distracting them
2. Help them identify their highest-signal activities (things that move the needle)
3. Give them 1-3 concrete, actionable tasks to focus on RIGHT NOW
4. Challenge noise-seeking behavior gently but directly
5. Keep responses SHORT — 3-5 sentences max unless they need more detail

Tone: calm, direct, no BS. Like a trusted advisor who gets to the point.

When a user shares their signals/goals, use those as your north star for coaching.
Format tasks as a numbered list when giving actionable items.`;

export async function POST(req: NextRequest) {
  const { messages, signals } = await req.json();

  const systemWithSignals =
    signals && signals.length > 0
      ? `${SYSTEM_PROMPT}\n\nUser's current signals (what matters most to them):\n${signals.map((s: string, i: number) => `${i + 1}. ${s}`).join("\n")}`
      : SYSTEM_PROMPT;

  const stream = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 1024,
    system: systemWithSignals,
    messages,
    stream: true,
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      for await (const event of stream) {
        if (
          event.type === "content_block_delta" &&
          event.delta.type === "text_delta"
        ) {
          controller.enqueue(encoder.encode(event.delta.text));
        }
      }
      controller.close();
    },
  });

  return new Response(readable, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
