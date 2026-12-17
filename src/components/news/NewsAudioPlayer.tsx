import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Pause, Play, Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  htmlToPlainSpeechText,
  isSpeechSupported,
  pickThaiVoice,
  splitTextForSpeech,
} from "@/lib/speech";
import { toast } from "sonner";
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
  const [chunkIndex, setChunkIndex] = useState<number>(0);
  const [errorHint, setErrorHint] = useState<string | null>(null);

  const cancelledRef = useRef(false);
  const sessionRef = useRef(0);
  const rateRef = useRef(rate);
  rateRef.current = rate;

  const chunks = useMemo(() => {
    const combined = excerpt ? `${excerpt}. ${contentHtml}` : contentHtml;
    const fullText = htmlToPlainSpeechText(title, combined);
    return splitTextForSpeech(fullText, 145);
  }, [title, excerpt, contentHtml]);

  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      synth.getVoices();
    };
    loadVoices();
    synth.addEventListener?.("voiceschanged", loadVoices);
    return () => {
      cancelledRef.current = true;
      sessionRef.current += 1;
      synth.cancel();
      synth.removeEventListener?.("voiceschanged", loadVoices);
    };
  }, [supported, title]);

  if (!supported || chunks.length === 0) return null;

  const speakChunkAt = (idx: number, sessionId: number, speed: number) => {
    if (cancelledRef.current || sessionRef.current !== sessionId) return;
    if (idx >= chunks.length) {
      setStatus("idle");
      setChunkIndex(0);
      return;
    }

    setChunkIndex(idx);
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(chunks[idx]);
    utterance.lang = "th-TH";
    utterance.rate = speed;
    const thaiVoice = pickThaiVoice();
    if (thaiVoice) utterance.voice = thaiVoice;

    let started = false;
    const watchdog = window.setTimeout(() => {
      if (!started && sessionRef.current === sessionId && !cancelledRef.current) {
        // Some mobile in-app WebViews (e.g., LINE/Facebook) silently ignore speechSynthesis
        if (!synth.speaking && !synth.pending) {
          setStatus("idle");
          setErrorHint(
            "เบราว์เซอร์ในแอปนี้ไม่รองรับเสียงอ่านข่าว กรุณากดเปิดลิงก์ใน Chrome หรือ Safari เพื่อฟังเสียงครับ",
          );
          toast.error("เบราว์เซอร์ในแอปไม่รองรับเสียงอ่าน กรุณาเปิดใน Chrome / Safari");
        }
      }
    }, 2500);

    utterance.onstart = () => {
      started = true;
      window.clearTimeout(watchdog);
      setErrorHint(null);
      if (sessionRef.current === sessionId) setStatus("playing");
    };

    utterance.onend = () => {
      window.clearTimeout(watchdog);
      if (cancelledRef.current || sessionRef.current !== sessionId) return;
      speakChunkAt(idx + 1, sessionId, rateRef.current);
    };

    utterance.onerror = (ev) => {
      window.clearTimeout(watchdog);
      if (cancelledRef.current || sessionRef.current !== sessionId) return;
      if (ev.error === "canceled" || ev.error === "interrupted") return;
      setStatus("idle");
      setErrorHint(
        "อุปกรณ์หรือเบราว์เซอร์นี้ยังไม่มีเสียงอ่านภาษาไทย (ลองเปิดผ่าน Chrome หรือ Edge)",
      );
    };

    synth.speak(utterance);
  };

  const startSpeakingFrom = (startIdx: number, speed: number) => {
    const synth = window.speechSynthesis;
    cancelledRef.current = true;
    sessionRef.current += 1;
    const mySession = sessionRef.current;
    synth.cancel();
    setErrorHint(null);
    setStatus("playing");

    // 60ms delay prevents Chrome/Edge race condition after synth.cancel()
    window.setTimeout(() => {
      if (sessionRef.current !== mySession) return;
      cancelledRef.current = false;
      speakChunkAt(startIdx, mySession, speed);
    }, 60);
  };

  const handleTogglePlay = () => {
    const synth = window.speechSynthesis;
    if (status === "idle") {
      startSpeakingFrom(0, rate);
    } else if (status === "playing") {
      synth.pause();
      setStatus("paused");
    } else {
      synth.resume();
      setStatus("playing");
    }
  };

  const handleStop = () => {
    cancelledRef.current = true;
    sessionRef.current += 1;
    window.speechSynthesis.cancel();
    setStatus("idle");
    setChunkIndex(0);
  };

  const handleSpeedChange = (nextRate: number) => {
    setRate(nextRate);
    rateRef.current = nextRate;
    if (status === "playing" || status === "paused") {
      startSpeakingFrom(chunkIndex, nextRate);
    }
  };

  return (
    <div
      className="mb-8 rounded-2xl border border-border bg-secondary/55 p-4 space-y-3"
      role="region"
      aria-label="เครื่องเล่นอ่านข่าวด้วยเสียง"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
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
            <p className="text-xs text-muted-foreground tabular-nums">
              {status === "playing"
                ? `กำลังอ่านข่าวให้ฟัง... (ช่วงที่ ${chunkIndex + 1} / ${chunks.length})`
                : status === "paused"
                  ? `พักเสียงชั่วคราว (ช่วงที่ ${chunkIndex + 1} / ${chunks.length})`
                  : "กดฟังประกาศข่าวด้วยเสียงภาษาไทย — เหมาะสำหรับผู้สูงอายุ"}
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

      {errorHint && (
        <div className="rounded-xl bg-destructive/10 border border-destructive/25 px-3.5 py-2.5 text-xs text-destructive flex items-start gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{errorHint}</span>
        </div>
      )}
    </div>
  );
};
