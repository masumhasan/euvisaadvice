"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

const mmss = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** "Listen to this lesson": play/pause, seek bar, elapsed/total time and an animated level meter while playing. */
export function AudioPlayerCard({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [failed, setFailed] = useState(false);

  function toggle() {
    const el = audio.current;
    if (!el) return;
    if (playing) el.pause();
    else void el.play().catch(() => setFailed(true));
  }

  return (
    <div className={cn("flex items-center gap-space-md rounded-xl border bg-surface-level-1 p-space-md shadow-md", playing ? "border-gold-hairline-bright" : "border-gold-hairline")}>
      <audio
        onEnded={() => setPlaying(false)}
        onError={() => setFailed(true)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        preload="metadata"
        ref={audio}
        src={src}
      />
      <button
        aria-label={playing ? "Pause narration" : "Play narration"}
        className="w-11 h-11 shrink-0 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-gold-hover transition-colors disabled:opacity-50"
        disabled={failed}
        onClick={toggle}
        type="button"
      >
        <Icon className="text-[24px]" filled name={playing ? "pause" : "play_arrow"} />
      </button>
      <div className="flex-1 min-w-0 space-y-1">
        <p className="font-label-interactive text-label-interactive text-text-primary">Listen to this lesson</p>
        {failed ? (
          <p className="font-body-muted text-body-muted text-status-danger" role="alert">
            The narration could not be loaded.
          </p>
        ) : (
          <div className="flex items-center gap-space-sm">
            <input
              aria-label="Seek"
              className="flex-1 accent-primary"
              max={duration || 0}
              min={0}
              onChange={(e) => {
                if (audio.current) audio.current.currentTime = Number(e.target.value);
              }}
              step={1}
              type="range"
              value={Math.min(time, duration || 0)}
            />
            <span className="font-label-code text-[0.75rem] text-text-muted tabular-nums whitespace-nowrap">
              {mmss(time)} / {duration ? mmss(duration) : "--:--"}
            </span>
          </div>
        )}
        <p className="font-label-code text-[0.6875rem] text-text-muted">Narrated walkthrough</p>
      </div>
      <span aria-hidden="true" className="hidden sm:flex items-end gap-0.5 h-6">
        {[0, 1, 2, 3, 4].map((i) => (
          <i key={i} className={cn("w-1 rounded-full bg-primary", playing ? "animate-pulse h-6" : "h-1.5 opacity-40")} style={{ animationDelay: `${i * 120}ms` }} />
        ))}
      </span>
    </div>
  );
}
