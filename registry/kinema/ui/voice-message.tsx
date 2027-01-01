"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Pause, Play } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const SPEEDS = [1, 1.5, 2];
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Bar heights from a seed, so the waveform is the same on the server and in the browser. */
function bars(seed: string, count: number) {
  let x = [...seed].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5381) || 1;
  return Array.from({ length: count }, (_, i) => {
    x = (x * 1664525 + 1013904223) >>> 0;
    const wave = 0.55 + 0.45 * Math.sin(i / 3.1);
    return 0.18 + (x / 4294967296) * 0.82 * wave;
  });
}

/**
 * A voice note in a chat. The waveform fills as it plays, you can tap or
 * drag it to jump, switch the speed, and open the transcript underneath.
 * Pass `src` to play a real file. Without one it runs a timer for demos.
 */
function VoiceMessage({
  duration,
  src,
  transcript,
  seed = "voice",
  className,
}: {
  /** Length in seconds. */
  duration: number;
  /** Audio file to play. Playback is simulated when missing. */
  src?: string;
  transcript?: string;
  /** Any string. It decides the shape of the waveform. */
  seed?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [playing, setPlaying] = React.useState(false);
  const [time, setTime] = React.useState(0);
  const [speed, setSpeed] = React.useState(1);
  const [open, setOpen] = React.useState(false);
  const audio = React.useRef<HTMLAudioElement | null>(null);
  const track = React.useRef<HTMLDivElement>(null);
  const heights = React.useMemo(() => bars(seed, 44), [seed]);
  const share = Math.min(1, time / duration);

  // Simulated playback, or follow the real audio element.
  React.useEffect(() => {
    if (!playing) return;
    if (src) {
      const a = audio.current;
      if (!a) return;
      a.playbackRate = speed;
      void a.play().catch(() => setPlaying(false));
      const tick = setInterval(() => setTime(a.currentTime), 100);
      return () => {
        clearInterval(tick);
        a.pause();
      };
    }
    let last = performance.now();
    const tick = setInterval(() => {
      const now = performance.now();
      const step = ((now - last) / 1000) * speed;
      last = now;
      setTime((t) => Math.min(duration, t + step));
    }, 60);
    return () => clearInterval(tick);
  }, [playing, speed, src, duration]);

  React.useEffect(() => {
    if (time >= duration && playing) {
      setPlaying(false);
      setTime(0);
      if (audio.current) audio.current.currentTime = 0;
    }
  }, [time, duration, playing]);

  const seek = (t: number) => {
    const next = Math.min(duration, Math.max(0, t));
    setTime(next);
    if (audio.current) audio.current.currentTime = next;
  };
  const seekFromPointer = (clientX: number) => {
    const r = track.current?.getBoundingClientRect();
    if (r) seek(((clientX - r.left) / r.width) * duration);
  };

  return (
    <div data-slot="voice-message" className={cn("w-full max-w-sm rounded-2xl border bg-card p-3", className)}>
      {src && <audio ref={audio} src={src} preload="metadata" />}
      <div className="flex items-center gap-3">
        <motion.button
          type="button"
          aria-label={playing ? "Pause" : "Play"}
          onClick={() => setPlaying((p) => !p)}
          whileTap={reduce ? undefined : { scale: 0.9 }}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={playing ? "pause" : "play"} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.15 }} className="grid place-items-center">
              {playing ? <Pause className="size-4 fill-current" /> : <Play className="size-4 translate-x-px fill-current" />}
            </motion.span>
          </AnimatePresence>
        </motion.button>
        <div
          ref={track}
          role="slider"
          tabIndex={0}
          aria-label="Position"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${clock(time)} of ${clock(duration)}`}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            seekFromPointer(e.clientX);
          }}
          onPointerMove={(e) => {
            if (e.buttons === 1) seekFromPointer(e.clientX);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") seek(time + 2);
            else if (e.key === "ArrowLeft") seek(time - 2);
            else if (e.key === "Home") seek(0);
            else if (e.key === "End") seek(duration);
            else return;
            e.preventDefault();
          }}
          className="flex h-10 min-w-0 flex-1 cursor-pointer touch-none items-center gap-[2px] rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
        >
          {heights.map((h, i) => {
            const on = i / heights.length < share;
            return (
              <motion.span
                key={i}
                aria-hidden="true"
                className={cn("min-w-0 flex-1 rounded-full transition-colors duration-150", on ? "bg-primary" : "bg-muted-foreground/30")}
                style={{ height: `${h * 100}%` }}
                animate={playing && !reduce && Math.abs(i / heights.length - share) < 0.04 ? { scaleY: 1.35 } : { scaleY: 1 }}
                transition={{ type: "spring", visualDuration: 0.2, bounce: 0.4 }}
              />
            );
          })}
        </div>
        <button
          type="button"
          aria-label={`Speed ${speed}x. Change speed`}
          onClick={() => setSpeed((s) => SPEEDS[(SPEEDS.indexOf(s) + 1) % SPEEDS.length])}
          className="w-10 shrink-0 rounded-md border py-1 text-xs font-medium tabular-nums text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40"
        >
          {speed}x
        </button>
      </div>
      <div className="mt-1.5 flex items-center justify-between pl-[3.25rem] text-xs text-muted-foreground">
        <span className="tabular-nums">{clock(playing || time > 0 ? time : duration)}</span>
        {transcript && (
          <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="rounded-md px-1 font-medium outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50">
            {open ? "Hide transcript" : "Transcript"}
          </button>
        )}
      </div>
      <AnimatePresence initial={false}>
        {open && transcript && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0 }} className="overflow-hidden">
            <p className="mt-2 border-t pt-2 text-sm leading-6 text-muted-foreground">{transcript}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export { VoiceMessage };
