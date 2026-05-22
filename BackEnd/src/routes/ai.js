import { Router } from "express";
import { z } from "zod";
import { generateGeminiText } from "../services/gemini.js";
import { runBusinessAnalysis } from "../services/analysis.js";

const chatSchema = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant", "system"]), content: z.string() })),
  sessionId: z.string().optional(),
  context: z.object({ category: z.string().optional(), location: z.string().optional() }).optional(),
});

function extractBusinessIntent(text) {
  const t = text.toLowerCase();
  const openMatch = t.match(/(?:should i|can i|open|start)\s+(?:a |an )?([a-z\s]+?)\s+in\s+([^?.\n]+)/i);
  if (openMatch) return { category: openMatch[1].trim(), location: openMatch[2].trim() };
  const catMatch = t.match(/\b(cafe|gym|restaurant|salon|retail|coffee shop)\b/i);
  const locMatch = t.match(/\bin\s+([^?.\n]+)/i);
  if (catMatch && locMatch) return { category: catMatch[1].trim(), location: locMatch[1].trim() };
  return null;
}

export function aiRouter(db) {
  const r = Router();

  r.post("/chat", async (req, res) => {
    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const { messages, sessionId, context } = parsed.data;
    const userId = req.userId;
    const lang = req.lang || "en";
    const sid = sessionId || `sess-${userId}-${Date.now()}`;
    const lastUser = [...messages].reverse().find((m) => m.role === "user");

    let analysisBlock = "";
    const intent = extractBusinessIntent(lastUser?.content || "") || (context?.category && context?.location ? { category: context.category, location: context.location } : null);

    if (intent?.category && intent?.location) {
      try {
        const a = await runBusinessAnalysis({ category: intent.category, location: intent.location, lang });
        analysisBlock = `Market snapshot (BIZFLOW):\n- Competitors: ${a.competitors}, avg rating ${a.averageRating}\n- Business score: ${a.businessScore} (${a.recommendationTier})\n- Rent estimate: ${a.rentEstimateMonthly}/mo\n- Est. monthly profit (illustrative): ${a.ai.estimatedMonthlyProfit}\n- Profit outlook: ${a.ai.profitOutlookSummary}\n- AI recommendation: ${a.ai.finalRecommendation}\n- Risk: ${a.ai.riskLevel}\nStrengths: ${a.ai.strengths?.join("; ")}\nWeaknesses: ${a.ai.weaknesses?.join("; ")}`;
      } catch (e) {
        analysisBlock = `(Analysis error: ${e.message})`;
      }
    }

    const systemPreamble = `You are BIZFLOW, an AI business consultant. Respond in ${lang === "ar" ? "Arabic" : "English"}. Be concise, actionable, and friendly. Use the following internal data when relevant:\n${analysisBlock}`;
    const promptMessages = [{ role: "system", content: systemPreamble }, ...messages.filter((m) => m.role !== "system")];
    const combined = promptMessages.map((m) => `${m.role.toUpperCase()}: ${m.content}`).join("\n\n");

    let reply = "";
    try {
      reply = await generateGeminiText(`You are assisting in a chat. Respond in ${lang === "ar" ? "Arabic" : "English"}. Respond as the assistant only.\n\n${combined}`);
    } catch (e) {
      reply = `I could not reach the AI service (${e.message}). Here's what I have:\n${analysisBlock || "No market data."}`;
    }

    if (lastUser) {
      db.prepare(`INSERT INTO chat_messages (user_id, session_id, role, content) VALUES (?, ?, 'user', ?)`).run(userId, sid, lastUser.content);
    }
    db.prepare(`INSERT INTO chat_messages (user_id, session_id, role, content) VALUES (?, ?, 'assistant', ?)`).run(userId, sid, reply);

    res.json({ reply, sessionId: sid });
  });

  return r;
}
