import { useState } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { MessageSquare, X, Send } from "lucide-react";
import { Input } from "./ui/input";
import OpenAI from "openai";

// Initialize OpenAI client
const client = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true, // since running in browser (Vite)
});

export const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I'm your AI productivity assistant. How can I help you organize your day?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const newMessages = [...messages, { role: "user", content: input }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await client.chat.completions.create({
        model: "gpt-4o-mini", // or "gpt-4o" if available
        messages: newMessages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      });

      const aiMessage = response.choices[0].message?.content || "Hmm, I couldn’t generate a response.";
      setMessages([...newMessages, { role: "assistant", content: aiMessage }]);
    } catch (err) {
      console.error("OpenAI error:", err);
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content:
            "⚠️ Sorry, I ran into a problem connecting to the AI. Please check your API key or internet connection.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // collapsed floating button
  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        size="lg"
        className="fixed bottom-24 left-6 rounded-full h-16 w-16 p-0 glow-magenta animate-pulse-glow"
      >
        <MessageSquare className="h-6 w-6" />
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-24 left-6 w-80 h-96 glass-strong border-secondary/30 flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-secondary/30">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-secondary animate-pulse" />
          <h3 className="font-bold text-glow-magenta">AI Assistant</h3>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-lg ${
              msg.role === "assistant"
                ? "glass-strong border-secondary/30"
                : "bg-primary/20 ml-8"
            }`}
          >
            <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
          </div>
        ))}
        {loading && (
          <div className="text-xs text-gray-400 italic">AI is typing...</div>
        )}
      </div>

      <div className="p-4 border-t border-secondary/30 flex gap-2">
        <Input
          placeholder="Ask me anything..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          className="glass"
          disabled={loading}
        />
        <Button
          onClick={sendMessage}
          size="icon"
          className="glow-magenta"
          disabled={loading}
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
};
