import { useEffect, useMemo, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Send, Sparkles, Zap, Clock, Target, Mic, Square, Volume2, MicOff,
  Power, Hand, Globe, PlayCircle, Download, Radio,
  AudioWaveform as Waveform,   // ✅ add this alias
} from "lucide-react";

import OpenAI from "openai";

interface Message {
  role: "user" | "assistant";
  content: string;
}

declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

type SpeechRecognitionType = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((this: SpeechRecognitionType, ev: any) => any) | null;
  onerror: ((this: SpeechRecognitionType, ev: any) => any) | null;
  onend: ((this: SpeechRecognitionType, ev: any) => any) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

// Initialize OpenAI client
const client = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true,
});

const WAKE_WORD = "hey desk"; // change if you like (e.g., "ok desk")

const Assistant = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm your AI productivity assistant. I can help you organize your day, suggest focus sessions, or optimize your workspace. What would you like help with?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // ---- Voice state ----
  const [isListening, setIsListening] = useState(false); // active command capture
  const [interimTranscript, setInterimTranscript] = useState("");
  const [voiceReplies, setVoiceReplies] = useState(true);

  // New toggles
  const [holdToTalk, setHoldToTalk] = useState(true); // press & hold mic
  const [wakeWordOn, setWakeWordOn] = useState(false); // passive "hey desk"

  // Audio level meter (0..1)
  const [level, setLevel] = useState(0);

  // Refs
  const recognitionRef = useRef<SpeechRecognitionType | null>(null); // main recognizer for commands
  const wakeRecognitionRef = useRef<SpeechRecognitionType | null>(null); // passive wake listener

  // WebAudio
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);

  const hasSTT = useMemo(
    () => typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition),
    []
  );
  const hasTTS = useMemo(() => typeof window !== "undefined" && "speechSynthesis" in window, []);

  // ====== Helpers: Audio meter ======
  const stopMeter = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    setLevel(0);
    try { analyserRef.current?.disconnect(); } catch {}
    try { mediaStreamRef.current?.getTracks().forEach(t => t.stop()); } catch {}
    analyserRef.current = null;
    mediaStreamRef.current = null;
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => {});
    }
    audioCtxRef.current = null;
  };

  const startMeter = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      mediaStreamRef.current = stream;

      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyserRef.current = analyser;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteTimeDomainData(data);
        // Compute RMS-ish volume
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128; // -1..1
          sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length);
        setLevel(Math.min(1, rms * 3)); // boost a bit for UI
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      // Meter unavailable (permissions denied, etc.)
    }
  };

  // ====== TTS ======
  const speak = (text: string) => {
    if (!hasTTS || !voiceReplies) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1;
      utter.pitch = 1;
      utter.volume = 1;
      window.speechSynthesis.speak(utter);
    } catch {}
  };

  // ====== STT main recognizer (command capture) ======
  useEffect(() => {
    if (!hasSTT) return;
    const RecognitionCtor = (window.SpeechRecognition || window.webkitSpeechRecognition) as new () => SpeechRecognitionType;
    const rec = new RecognitionCtor();
    rec.lang = "en-IN"; // tune to your audience
    rec.interimResults = true;
    rec.continuous = false;

    rec.onresult = (event: any) => {
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) final += transcript;
        else interim += transcript;
      }
      setInterimTranscript(interim);
      if (final) {
        setInput((prev) => (prev ? `${prev} ${final}`.trim() : final.trim()));
      }
    };

    rec.onerror = () => {
      setIsListening(false);
      setInterimTranscript("");
      stopMeter();
    };

    rec.onend = () => {
      setIsListening(false);
      setInterimTranscript("");
      stopMeter();
      // Auto-send if we got something
      if (input.trim().length > 0) {
        // slight delay so 'final' text is in state
        setTimeout(() => sendMessage(), 80);
      }
      // If wake word mode is on, re-arm passive listener
      if (wakeWordOn) {
        startWakeListener();
      }
    };

    recognitionRef.current = rec;
    return () => {
      try { rec.abort(); } catch {}
      recognitionRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasSTT, wakeWordOn, input]);

  // ====== Wake word passive listener ======
  const startWakeListener = () => {
    if (!hasSTT) return;
    if (wakeRecognitionRef.current) return; // already running
    try {
      const RecognitionCtor = (window.SpeechRecognition || window.webkitSpeechRecognition) as new () => SpeechRecognitionType;
      const wake = new RecognitionCtor();
      wake.lang = "en-IN";
      wake.interimResults = true;
      wake.continuous = true;

      let lastHeardAt = 0;

      wake.onresult = (event: any) => {
        let chunk = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          chunk += event.results[i][0].transcript.toLowerCase();
        }
        if (!chunk) return;

        // debounce: ignore repeated detections within 2 seconds
        const now = Date.now();
        if (chunk.includes(WAKE_WORD) && now - lastHeardAt > 2000) {
          lastHeardAt = now;
          // Friendly cue
          try {
            window.speechSynthesis.cancel();
            const cue = new SpeechSynthesisUtterance("Listening");
            cue.rate = 1.1;
            cue.pitch = 1.1;
            if (voiceReplies && hasTTS) window.speechSynthesis.speak(cue);
          } catch {}

          // Switch to command capture
          try { wake.stop(); } catch { wake.abort(); }
          wakeRecognitionRef.current = null;
          startListening();
        }
      };

      wake.onerror = () => {
        // Keep quiet; user can toggle off/on
        stopMeter();
        wakeRecognitionRef.current = null;
      };

      wake.onend = () => {
        // If still enabled and we didn't just switch to active listening, restart
        if (wakeWordOn && !isListening) {
          try { wake.start(); } catch {}
        } else {
          wakeRecognitionRef.current = null;
        }
      };

      wakeRecognitionRef.current = wake;
      try { wake.start(); } catch {}
      // Start meter too (since mic is open)
      startMeter();
    } catch {
      // couldn't start wake listener
    }
  };

  const stopWakeListener = () => {
    try { wakeRecognitionRef.current?.stop(); } catch { wakeRecognitionRef.current?.abort(); }
    wakeRecognitionRef.current = null;
    stopMeter();
  };

  // Toggle wake word side effects
  useEffect(() => {
    if (wakeWordOn) {
      startWakeListener();
    } else {
      stopWakeListener();
    }
    // cleanup on unmount
    return () => stopWakeListener();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wakeWordOn]);

  // ====== Command listening controls ======
  const startListening = async () => {
    if (!hasSTT || loading || isListening) return;
    try {
      // If wake mode is running, it already holds the mic; keep meter running
      if (!wakeWordOn) await startMeter();
      setInterimTranscript("");
      recognitionRef.current?.start();
      setIsListening(true);
    } catch {
      setIsListening(true);
    }
  };

  const stopListening = () => {
    if (!hasSTT) return;
    try {
      recognitionRef.current?.stop();
    } catch {
      recognitionRef.current?.abort();
    } finally {
      setIsListening(false);
      if (!wakeWordOn) stopMeter();
    }
  };

  // ====== Suggestions ======
  const suggestions = [
    { icon: Target, text: "Prioritize my tasks", color: "primary" },
    { icon: Clock, text: "Start a focus session", color: "secondary" },
    { icon: Zap, text: "Quick productivity tips", color: "accent" },
    { icon: Sparkles, text: "Optimize my workspace", color: "primary" },
  ];

  // ====== Send message ======
  const sendMessage = async (text?: string) => {
    const messageText = (text ?? input).trim();
    if (!messageText) return;

    const newMessages = [...messages, { role: "user", content: messageText }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: newMessages.map((msg) => ({ role: msg.role, content: msg.content })),
      });

      const aiReply =
        response.choices[0].message?.content ||
        "I'm here to help, but I couldn’t generate a response right now.";

      setMessages([...newMessages, { role: "assistant", content: aiReply }]);
      speak(aiReply);
    } catch (error) {
      console.error("OpenAI Error:", error);
      const msg =
        "⚠️ Sorry, I couldn’t connect to the AI service. Please check your API key or internet connection.";
      setMessages([...newMessages, { role: "assistant", content: msg }]);
      speak(msg);
    } finally {
      setLoading(false);
    }
  };

  // ====== UI ======
  return (
    <div className="min-h-screen pb-24 pt-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-3 h-3 rounded-full bg-secondary animate-pulse" />
            <h1 className="text-4xl font-bold text-glow-magenta">AI Assistant</h1>
          </div>
          <p className="text-muted-foreground">Your intelligent productivity companion</p>
        </div>

        {/* Status & Quick Actions */}
        <Card className="glass-strong p-6 mb-6">
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-secondary/30">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-secondary/30 to-primary/30 flex items-center justify-center animate-pulse-glow">
              <Sparkles className="h-8 w-8 text-secondary" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-bold text-lg mr-2">Assistant Status</h3>
                <Badge className="bg-secondary/20 text-secondary border-secondary/30">
                  {loading ? "Thinking..." : "Online & Ready"}
                </Badge>
                {hasSTT ? (
                  <Badge className={`border ${isListening ? "bg-primary/20 border-primary/40 text-primary" : "bg-muted/30 border-muted/40"}`}>
                    Mic {isListening ? "On" : "Off"}
                  </Badge>
                ) : (
                  <Badge className="bg-muted/30 border-muted/40">Mic unavailable</Badge>
                )}
                {hasTTS && (
                  <Button
                    type="button"
                    size="sm"
                    variant={voiceReplies ? "default" : "outline"}
                    className="h-7 px-2"
                    onClick={() => setVoiceReplies(v => !v)}
                    title={voiceReplies ? "Voice replies enabled" : "Voice replies disabled"}
                  >
                    <Volume2 className="h-4 w-4 mr-1" />
                    {voiceReplies ? "Voice" : "Mute"}
                  </Button>
                )}
                {/* Wake word toggle */}
                <Button
                  type="button"
                  size="sm"
                  variant={wakeWordOn ? "default" : "outline"}
                  className="h-7 px-2"
                  onClick={() => setWakeWordOn(v => !v)}
                  title="Toggle wake word"
                >
                  <Power className="h-4 w-4 mr-1" />
                  {wakeWordOn ? `“${WAKE_WORD}” On` : "Wake Off"}
                </Button>
                {/* Hold-to-talk toggle */}
                <Button
                  type="button"
                  size="sm"
                  variant={holdToTalk ? "default" : "outline"}
                  className="h-7 px-2"
                  onClick={() => setHoldToTalk(v => !v)}
                  title="Toggle hold-to-talk"
                >
                  <Hand className="h-4 w-4 mr-1" />
                  {holdToTalk ? "Hold-to-talk" : "Tap-to-talk"}
                </Button>
              </div>

              {/* Audio level meter */}
              <div className="mt-3 flex items-center gap-2">
                <Waveform className="h-4 w-4 opacity-70" />
                <div className="h-2 flex-1 rounded-full bg-muted/40 overflow-hidden">
                  <div
                    className={`h-2 transition-[width] duration-75 ${isListening || wakeWordOn ? "bg-primary" : "bg-muted/60"}`}
                    style={{ width: `${Math.round(level * 100)}%` }}
                  />
                </div>
                <span className="text-[10px] text-muted-foreground w-10 text-right">
                  {Math.round(level * 100)}%
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {suggestions.map((suggestion, idx) => {
              const Icon = suggestion.icon;
              return (
                <Button
                  key={idx}
                  variant="outline"
                  className="justify-start h-auto py-3"
                  onClick={() => sendMessage(suggestion.text)}
                  disabled={loading}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {suggestion.text}
                </Button>
              );
            })}
          </div>
        </Card>

        {/* Chat Section */}
        <Card className="glass-strong p-6 mb-6 max-h-96 overflow-y-auto">
          <div className="space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-lg ${
                  msg.role === "assistant"
                    ? "glass border-secondary/30"
                    : "bg-primary/10 border border-primary/30 ml-12"
                }`}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {msg.content}
                </p>
              </div>
            ))}
            {isListening && (
              <div className="p-3 rounded-md border border-dashed text-sm text-muted-foreground">
                🎙️ Listening… <span className="italic">{interimTranscript || "start speaking"}</span>
              </div>
            )}
            {loading && <p className="text-xs text-muted-foreground italic">AI is thinking...</p>}
          </div>
        </Card>

        {/* Input Section */}
        <Card className="glass-strong p-4">
          <div className="flex gap-3 items-stretch">
            <Input
              placeholder="Ask me anything about productivity… (mic supports hold-to-talk or wake word)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              className="glass flex-1"
              disabled={loading || isListening}
            />

            {/* Mic Button (supports hold-to-talk) */}
            <Button
              type="button"
              variant={isListening ? "destructive" : "outline"}
              disabled={!hasSTT || loading}
              title={isListening ? "Stop recording" : holdToTalk ? "Hold to talk" : "Tap to start"}
              onClick={!holdToTalk ? (isListening ? stopListening : startListening) : undefined}
              onMouseDown={holdToTalk ? startListening : undefined}
              onMouseUp={holdToTalk ? stopListening : undefined}
              onMouseLeave={holdToTalk ? stopListening : undefined}
              onTouchStart={holdToTalk ? startListening : undefined}
              onTouchEnd={holdToTalk ? stopListening : undefined}
            >
              {isListening ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>

            {/* Send Button */}
            <Button onClick={() => sendMessage()} className="glow-magenta" disabled={loading}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
          {!hasSTT && (
            <p className="mt-2 text-xs text-muted-foreground">
              Your browser doesn’t support Speech Recognition. Try Chrome/Edge on desktop or Android.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
};

export default Assistant;
