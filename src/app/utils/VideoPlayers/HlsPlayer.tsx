"use client";
import { useEffect, useRef } from "react";
import Hls from "hls.js";
import * as PlyrModule from "plyr";
import "plyr/dist/plyr.css";

const Plyr = PlyrModule.default || PlyrModule;

interface HlsPlayerProps {
  src: string;
}

export default function HlsPlayer({ src }: HlsPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let hls: Hls | null = null;
    let player: any = null;

    if (Hls.isSupported()) {
      hls = new Hls();
      hls.loadSource(src);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        const levels = hls!.levels;
        const qualityOptions = levels
          .map((level, index) => ({
            label: `${level.height}p`,
            value: index,
          }))
          .filter((v, i, a) => a.findIndex((t) => t.label === v.label) === i);

        qualityOptions.unshift({ label: "Auto", value: -1 });

        // Create quality labels object
        const qualityLabels = qualityOptions.reduce<Record<number, string>>(
          (acc, q) => {
            acc[q.value] = q.label;
            return acc;
          },
          {}
        );

        player = new Plyr(video, {
          controls: [
            "play",
            "progress",
            "current-time",
            "mute",
            "volume",
            "settings",
            "fullscreen",
          ],
          settings: ["quality", "speed"],
          quality: {
            default: -1,
            options: qualityOptions.map((q) => q.value),
            forced: true,
            onChange: (newQuality: number) => {
              hls!.currentLevel = newQuality;
            },
          },
          i18n: {
            qualityLabel: qualityLabels,
          },
        });
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
      player = new Plyr(video);
    }

    return () => {
      hls?.destroy();
      player?.destroy();
    };
  }, [src]);

  return <video ref={videoRef} controls playsInline />;
}
