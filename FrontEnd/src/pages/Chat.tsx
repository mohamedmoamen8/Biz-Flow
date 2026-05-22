import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Send } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { chatSend } from "@/lib/api";
import { useT } from "@/providers/LanguageProvider";

type Msg = { role: "user" | "assistant"; content: string };

export function Chat() {
  const { i18n } = useT();
  const ar = i18n.language.startsWith("ar");
  const txt = {
    initial: ar
      ? "\u0627\u0633\u0623\u0644 \u0623\u064a \u0633\u0624\u0627\u0644 - \u0645\u062b\u0627\u0644: \u0647\u0644 \u0623\u0641\u062a\u062d \u0643\u0627\u0641\u064a\u0647 \u0641\u064a \u0645\u062f\u064a\u0646\u0629 \u0646\u0635\u0631\u061f"
      : "Ask anything - e.g. Should I open a cafe in Nasr City?",
    error: ar ? "\u062e\u0637\u0623" : "Error",
    titleTop: ar ? "\u0627\u0644\u0645\u0633\u0627\u0639\u062f \u0627\u0644\u0630\u0643\u064a" : "AI assistant",
    title: ar ? "\u0645\u062d\u0627\u062f\u062b\u0629 \u0627\u0644\u0645\u0633\u062a\u0634\u0627\u0631" : "Consultant chat",
    subtitle: ar
      ? "\u0645\u062f\u0639\u0648\u0645 \u0639\u0628\u0631 /api/ai/chat - \u064a\u062a\u0645 \u0625\u0636\u0627\u0641\u0629 \u062a\u062d\u0644\u064a\u0644 \u0627\u0644\u0633\u0648\u0642 \u0639\u0646\u062f \u0630\u0643\u0631 \u0627\u0644\u0646\u0634\u0627\u0637 \u0648\u0627\u0644\u0645\u0648\u0642\u0639."
      : "Powered by /api/ai/chat - market analysis is injected when your question mentions a business and location.",
    you: ar ? "\u0623\u0646\u062a" : "You",
    thinking: ar ? "\u062c\u0627\u0631\u064a \u0627\u0644\u062a\u0641\u0643\u064a\u0631..." : "Thinking...",
    placeholder: ar
      ? "\u0647\u0644 \u0623\u0641\u062a\u062d \u0643\u0627\u0641\u064a\u0647 \u0641\u064a \u0645\u062f\u064a\u0646\u0629 \u0646\u0635\u0631\u061f"
      : "Should I open a cafe in Nasr City?",
  };
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content: txt.initial,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const bottomRef = useRef<HTMLDivElement>(null);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    const next: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const payload = { messages: next.map((m) => ({ role: m.role, content: m.content })), sessionId };
      const res = await chatSend(payload);
      setSessionId(res.sessionId);
      setMessages([...next, { role: "assistant", content: res.reply }]);
    } catch (e) {
      setMessages([...next, { role: "assistant", content: `${txt.error}: ${(e as Error).message}` }]);
    } finally {
      setLoading(false);
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-widest text-purple-300/80">{txt.titleTop}</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">{txt.title}</h1>
        <p className="mt-2 text-zinc-400">{txt.subtitle}</p>
      </div>

      <Card className="flex h-[min(70vh,640px)] flex-col overflow-hidden border-white/10 bg-zinc-900/40">
        <ScrollArea className="min-h-0 flex-1 p-4">
          <div className="space-y-4 pr-2">
            {messages.map((m, i) => (
              <motion.div key={`${i}-${m.content.slice(0, 12)}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                <Avatar className="h-9 w-9 border border-white/10"><AvatarFallback>{m.role === "user" ? txt.you : "AI"}</AvatarFallback></Avatar>
                <div className={`max-w-[85%] rounded-2xl border px-4 py-3 text-sm leading-relaxed ${m.role === "user" ? "border-blue-500/30 bg-blue-500/10 text-blue-50" : "border-white/10 bg-zinc-950/60 text-zinc-200"}`}>{m.content}</div>
              </motion.div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-zinc-500"><Loader2 className="h-4 w-4 animate-spin" />{txt.thinking}</div>
            )}
            <div ref={bottomRef} />
          </div>
        </ScrollArea>
        <div className="border-t border-white/10 p-4">
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void send(); }}>
            <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder={txt.placeholder} disabled={loading} />
            <Button type="submit" disabled={loading}><Send className="h-4 w-4" /></Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
