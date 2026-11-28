import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AbsoluteFill,
  Sequence,
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { createTikTokStyleCaptions, type Caption, type TikTokPage } from "@remotion/captions";

// How many ms of words get grouped onto one caption "page".
const COMBINE_MS = 1200;

export const Captions: React.FC<{ file: string; highlightColor: string }> = ({ file, highlightColor }) => {
  const [captions, setCaptions] = useState<Caption[] | null>(null);
  const [handle] = useState(() => delayRender("Loading captions"));
  const { fps } = useVideoConfig();

  const load = useCallback(async () => {
    try {
      const res = await fetch(staticFile(file));
      setCaptions(res.ok ? ((await res.json()) as Caption[]) : []);
      continueRender(handle);
    } catch (e) {
      cancelRender(e);
    }
  }, [file, handle]);

  useEffect(() => {
    load();
  }, [load]);

  const pages = useMemo(
    () => (captions ? createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: COMBINE_MS }).pages : []),
    [captions],
  );

  return (
    <AbsoluteFill>
      {pages.map((page, i) => {
        const next = pages[i + 1];
        const from = Math.floor((page.startMs / 1000) * fps);
        const endMs = Math.min(next ? next.startMs : Infinity, page.startMs + page.durationMs + 400);
        const duration = Math.max(1, Math.ceil(((endMs - page.startMs) / 1000) * fps));
        return (
          <Sequence key={i} from={from} durationInFrames={duration} layout="none">
            <CaptionPage page={page} highlightColor={highlightColor} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const CaptionPage: React.FC<{ page: TikTokPage; highlightColor: string }> = ({ page, highlightColor }) => {
  const frame = useCurrentFrame(); // relative to the Sequence start
  const { fps, width, height } = useVideoConfig();
  const nowMs = page.startMs + (frame / fps) * 1000;

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: height * 0.1 }}>
      <div
        style={{
          fontFamily: "Inter, system-ui, sans-serif",
          fontWeight: 800,
          fontSize: Math.round(Math.min(width, height) * 0.065),
          color: "white",
          textAlign: "center",
          whiteSpace: "pre",
          WebkitTextStroke: "2px black",
          paintOrder: "stroke",
          textShadow: "0 6px 24px rgba(0,0,0,0.8)",
        }}
      >
        {page.tokens.map((t) => {
          const active = t.fromMs <= nowMs && t.toMs > nowMs;
          return (
            <span key={t.fromMs} style={{ color: active ? highlightColor : "white" }}>
              {t.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
