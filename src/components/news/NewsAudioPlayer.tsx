import { useEffect, useMemo, useState } from "react";
import { Pause, Play, Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  htmlToPlainSpeechText,
  isSpeechSupported,
  pickThaiVoice,
} from "@/lib/speech";
import { cn } from "@/lib/utils";

interface NewsAudioPlayerProps {
  title: string;
  excerpt?: string | null;
  contentHtml: string;
}

const SPEEDS = [
  { rate: 0.85, label: "ช้า" },
  { rate: 1.0, label: "ปกติ" },
  { rate: 1.18, label: "เร็ว" },
] as const;

export const NewsAudioPlayer = ({
  title,
  excerpt,
  contentHtml,
}: NewsAudioPlayerProps) => {
  const supported = isSpeechSupported();
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");
  const [rate, setRate] = useState<number>(1.0);

  const speechText = useMemo(() => {
    const combined = excerpt ? `${excerpt}. ${contentHtml}` : contentHtml;
    return htmlToPlainSpeechText(title, combined);
  }, [title, excerpt, contentHtml]);

  useEffect(() => {
    if (!supported) return;
    // Trigger voice list hydration in Chromium browsers
    window.speechSynthesis.getVoices();
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [supported, title]);

  if (!supported || !speechText) return null;

  const startSpeaking = (speed: number) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.lang = "th-TH";
    utterance.rate = speed;
    const thaiVoice = pickThaiVoice();
    if (thaiVoice) utterance.voice = thaiVoice;

    utterance.onstart = () => setStatus("playing");
    utterance.onpause = () => setStatus("paused");
    utterance.onresume = () => setStatus("playing");
    utterance.onend = () => setStatus("idle");
    utterance.onerror = () => setStatus("idle");

    window.speechSynthesis.speak(utterance);
    setStatus("playing");
  };

  const handleTogglePlay = () => {
    if (status === "idle") {
      startSpeaking(rate);
    } else if (status === "playing") {
      window.speechSynthesis.pause();
      setStatus("paused");
    } else {
      window.speechSynthesis.resume();
      setStatus("playing");
    }
  };

  const handleStop = () => {
    window.speechSynthesis.cancel();
    setStatus("idle");
  };

  const handleSpeedChange = (nextRate: number) => {
    setRate(nextRate);
    if (status === "playing") {
      startSpeaking(nextRate);
    }
  };

  return (
    <div
      className="mb-8 rounded-2xl border border-border bg-secondary/55 p-4 flex flex-wrap items-center justify-between gap-3"
      role="region"
      aria-label="เครื่องเล่นอ่านข่าวด้วยเสียง"
    >
      <div className="flex items-center gap-3 min-w-0">
        <span
          className={cn(
            "h-11 w-11 rounded-xl flex items-center justify-center shrink-0 transition-base",
            status === "playing"
              ? "bg-accent text-accent-foreground shadow-gold"
              : "bg-primary text-primary-foreground",
          )}
        >
          <Volume2 className={cn("h-5 w-5", status === "playing" && "animate-pulse")} />
        </span>
        <div className="min-w-0">
          <div className="font-display font-bold text-sm sm:text-base text-foreground">
            ฟังข่าวนี้ด้วยเสียง
          </div>
          <p className="text-xs text-muted-foreground">
            {status === "playing"
              ? "กำลังอ่านข่าวให้ฟัง..."
              : status === "paused"
                ? "พักเสียงชั่วคราว — กดเล่นต่อได้"
                : "เหมาะสำหรับผู้สูงอายุหรือฟังระหว่างทำกิจกรรม"}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div
          className="inline-flex items-center rounded-xl border border-border bg-card p-0.5"
          role="group"
          aria-label="ความเร็วเสียงอ่าน"
        >
          {SPEEDS.map((s) => (
            <button
              type="button"
              key={s.rate}
              onClick={() => handleSpeedChange(s.rate)}
              className={cn(
                "px-2.5 py-1 text-xs font-semibold rounded-lg transition-base",
                rate === s.rate
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {s.label}
            </button>
          ))}
        </div>

        <Button
          type="button"
          size="sm"
          variant={status === "playing" ? "gold" : "royal"}
          onClick={handleTogglePlay}
          className="rounded-xl px-4"
        >
          {status === "playing" ? (
            <>
              <Pause className="h-4 w-4" /> พักชั่วคราว
            </>
          ) : (
            <>
              <Play className="h-4 w-4" /> {status === "paused" ? "ฟังต่อ" : "กดฟังข่าว"}
            </>
          )}
        </Button>

        {status !== "idle" && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleStop}
            className="rounded-xl bg-card"
            aria-label="หยุดฟัง"
          >
            <Square className="h-3.5 w-3.5" /> หยุด
          </Button>
        )}
      </div>
    </div>
  );
};
