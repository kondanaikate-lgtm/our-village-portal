import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Pause, Play, Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getThaiVoices,
  htmlToPlainSpeechText,
  isSpeechSupported,
  selectThaiVoiceFromList,
  splitTextForSpeech,
  waitForVoices,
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
  const [thaiVoices, setThaiVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>("");
  const [errorHint, setErrorHint] = useState<string | null>(null);

  const cancelledRef = useRef(false);
  const sessionRef = useRef(0);
  const rateRef = useRef(rate);
  rateRef.current = rate;

  // Read title + real news body (only fall back to excerpt if body is empty, preventing duplicate reads)
  const chunks = useMemo(() => {
    const sourceHtml = contentHtml?.trim() ? contentHtml : excerpt ?? "";
    const fullText = htmlToPlainSpeechText(title, sourceHtml);
    return splitTextForSpeech(fullText, 145);
  }, [title, excerpt, contentHtml]);

  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const syncVoices = () => {
      const list = getThaiVoices();
      setThaiVoices(list);
      setSelectedVoiceName((prev) => {
        if (prev && list.some((v) => v.name === prev)) return prev;
        return selectThaiVoiceFromList(list)?.name ?? "";
      });
    };
    syncVoices();
    synth.addEventListener?.("voiceschanged", syncVoices);
    return () => {
      cancelledRef.current = true;
      sessionRef.current += 1;
      synth.cancel();
      synth.removeEventListener?.("voiceschanged", syncVoices);
    };
  }, [supported, title]);

  if (!supported || chunks.length === 0) return null;

  const resolveVoice = async (): Promise<SpeechSynthesisVoice | null> => {
    const allVoices = await waitForVoices(900);
    const thList = allVoices.filter((v) =>
      selectThaiVoiceFromList([v]) !== null,
    );
    if (thList.length > 0) {
      setThaiVoices(thList);
      const chosen =
        thList.find((v) => v.name === selectedVoiceName) ??
        selectThaiVoiceFromList(thList);
      if (chosen) {
        setSelectedVoiceName(chosen.name);
        return chosen;
      }
    }
    return null;
  };

  const speakChunkAt = (
    idx: number,
    sessionId: number,
    speed: number,
    voice: SpeechSynthesisVoice,
  ) => {
    if (cancelledRef.current || sessionRef.current !== sessionId) return;
    if (idx >= chunks.length) {
      setStatus("idle");
      setChunkIndex(0);
      return;
    }

    setChunkIndex(idx);
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(chunks[idx]);
    utterance.voice = voice;
    utterance.lang = voice.lang || "th-TH";
    utterance.rate = speed;

    let started = false;
    const watchdog = window.setTimeout(() => {
      if (!started && sessionRef.current === sessionId && !cancelledRef.current) {
        if (!synth.speaking && !synth.pending) {
          setStatus("idle");
          setErrorHint(
            "เบราว์เซอร์นี้ไม่เริ่มเล่นเสียงอ่านข่าว กรุณาเปิดหน้าข่าวใน Chrome, Edge หรือ Safari โดยตรงครับ",
          );
        }
      }
    }, 3000);

    utterance.onstart = () => {
      started = true;
      window.clearTimeout(watchdog);
      setErrorHint(null);
      if (sessionRef.current === sessionId) setStatus("playing");
    };

    utterance.onend = () => {
      window.clearTimeout(watchdog);
      if (cancelledRef.current || sessionRef.current !== sessionId) return;
      speakChunkAt(idx + 1, sessionId, rateRef.current, voice);
    };

    utterance.onerror = (ev) => {
      window.clearTimeout(watchdog);
      if (cancelledRef.current || sessionRef.current !== sessionId) return;
      if (ev.error === "canceled" || ev.error === "interrupted") return;
      setStatus("idle");
      setErrorHint(
        "ไม่สามารถเล่นเสียงอ่านภาษาไทยบนอุปกรณ์นี้ได้ (แนะนำเปิดผ่าน Microsoft Edge หรือ Chrome)",
      );
    };

    synth.speak(utterance);
  };

  const startSpeakingFrom = async (startIdx: number, speed: number) => {
    const synth = window.speechSynthesis;
    cancelledRef.current = true;
    sessionRef.current += 1;
    const mySession = sessionRef.current;
    synth.cancel();
    setErrorHint(null);

    const thaiVoice = await resolveVoice();
    if (sessionRef.current !== mySession) return;

    if (!thaiVoice) {
      setStatus("idle");
      setErrorHint(
        "เครื่องหรือเบราว์เซอร์นี้ยังไม่มีชุดเสียงอ่านภาษาไทย (จึงป้องกันไม่ให้เสียงภาษาอังกฤษอ่านเป็นตัวเลข) — แนะนำเปิดหน้าเว็บใน Microsoft Edge หรือ Chrome เวอร์ชันล่าสุด หรือเพิ่มเสียงภาษาไทยในการตั้งค่าอุปกรณ์ครับ",
      );
      toast.error("ไม่พบเสียงอ่านภาษาไทยในเบราว์เซอร์นี้ (แนะนำเปิดผ่าน Edge / Chrome)");
      return;
    }

    setStatus("playing");
    window.setTimeout(() => {
      if (sessionRef.current !== mySession) return;
      cancelledRef.current = false;
      speakChunkAt(startIdx, mySession, speed, thaiVoice);
    }, 60);
  };

  const handleTogglePlay = () => {
    const synth = window.speechSynthesis;
    if (status === "idle") {
      void startSpeakingFrom(0, rate);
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
      void startSpeakingFrom(chunkIndex, nextRate);
    }
  };

  const currentSpokenChunk = chunks[chunkIndex];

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
              ฟังข่าวนี้ด้วยเสียงภาษาไทย
            </div>
            <p className="text-xs text-muted-foreground tabular-nums">
              {status === "playing"
                ? `กำลังอ่านช่วงที่ ${chunkIndex + 1} / ${chunks.length}`
                : status === "paused"
                  ? `พักเสียงชั่วคราว (ช่วงที่ ${chunkIndex + 1} / ${chunks.length})`
                  : thaiVoices.length > 0
                    ? `พร้อมอ่านข่าว (${thaiVoices.length} เสียงภาษาไทย)`
                    : "กดฟังประกาศข่าวด้วยเสียงภาษาไทย — เหมาะสำหรับผู้สูงอายุ"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {thaiVoices.length > 1 && (
            <select
              aria-label="เลือกเสียงอ่านภาษาไทย"
              value={selectedVoiceName}
              onChange={(e) => {
                setSelectedVoiceName(e.target.value);
                if (status === "playing") {
                  void startSpeakingFrom(chunkIndex, rate);
                }
              }}
              className="h-8 rounded-lg border border-border bg-card px-2 text-xs text-foreground max-w-[160px]"
            >
              {thaiVoices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name.replace(/Microsoft |Online \(Natural\) | - Thai \(Thailand\)/gi, "")}
                </option>
              ))}
            </select>
          )}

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

      {/* Live spoken sentence preview so visitors see exactly what is being read */}
      {status !== "idle" && currentSpokenChunk && (
        <div className="rounded-xl bg-card border border-primary/25 px-3.5 py-2.5 text-xs sm:text-sm text-foreground leading-relaxed">
          <span className="font-semibold text-primary mr-1.5">กำลังอ่าน:</span>
          <span>{currentSpokenChunk}</span>
        </div>
      )}

      {errorHint && (
        <div className="rounded-xl bg-destructive/10 border border-destructive/25 px-3.5 py-2.5 text-xs text-destructive flex items-start gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{errorHint}</span>
        </div>
      )}
    </div>
  );
};
