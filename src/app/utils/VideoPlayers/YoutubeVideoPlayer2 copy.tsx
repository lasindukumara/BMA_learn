"use client";

import React, { useEffect, useRef, useState } from "react";
import "./test.css";
import {
  FaPlay,
  FaPause,
  FaBackward,
  FaForward,
  FaVolumeMute,
  FaVolumeUp,
} from "react-icons/fa";

interface YouTubePlayerProps {
  videoId?: string;
  width?: number;
  height?: number;
}

const YouTubePlayer: React.FC<YouTubePlayerProps> = ({
  videoId = "Ayu4H2O9DVQ",

}) => {
  const playerRef = useRef<any>(null);
  const iframeId = `ytPlayer-${videoId}`;
  const [muted, setMuted] = useState<boolean>(false);

  useEffect(() => {
    const createPlayer = () => {
      try {
        const player = new (window as any).YT.Player(iframeId, {
          events: {
            onReady: () => {
              playerRef.current = player;
              try {
                setMuted(!!player.isMuted?.());
              } catch (e) {
                // ignore
              }
            },
          },
        });
        playerRef.current = player;
      } catch (err) {
        console.error("YT.Player create error", err);
      }
    };

    if ((window as any).YT && (window as any).YT.Player) {
      createPlayer();
    } else {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName("script")[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
      window.onYouTubeIframeAPIReady = () => {
        createPlayer();
      };
    }

    return () => {
      if (
        playerRef.current &&
        typeof playerRef.current.destroy === "function"
      ) {
        playerRef.current.destroy();
      }
    };
  }, []);

  const handlePlay = () => {
    playerRef.current?.playVideo?.();
  };

  const handlePause = () => {
    playerRef.current?.pauseVideo?.();
  };

  const handleSeek = (offsetSeconds: number) => {
    const current = playerRef.current?.getCurrentTime?.() ?? 0;
    const target = Math.max(0, current + offsetSeconds);
    playerRef.current?.seekTo?.(target, true);
  };

  const handleToggleMute = () => {
    if (!playerRef.current) return;
    if (playerRef.current.isMuted?.()) {
      playerRef.current.unMute?.();
    } else {
      playerRef.current.mute?.();
    }
    // update local state after toggling
    setTimeout(() => {
      try {
        setMuted(!!playerRef.current?.isMuted?.());
      } catch (e) {
        // ignore
      }
    }, 50);
  };

  return (
    <>
      <div className=" yt-embed-holder">
        <iframe
          id={iframeId}

          src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=0&loop=1&playlist=${videoId}&controls=0&color=white&modestbranding=0&rel=0&playsinline=1&enablejsapi=1`}
          title="YouTube video player"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        ></iframe>
      </div>

      <div
        className="yt-controls"
        style={{ marginTop: 8, display: "flex", gap: 8 }}
      >
        <button onClick={handlePlay} aria-label="Play video" title="Play">
          <FaPlay />
        </button>
        <button onClick={handlePause} aria-label="Pause video" title="Pause">
          <FaPause />
        </button>
        <button
          onClick={() => handleSeek(-10)}
          aria-label="Seek backward 10 seconds"
          title="Seek -10s"
        >
          <FaBackward />
        </button>
        <button
          onClick={() => handleSeek(10)}
          aria-label="Seek forward 10 seconds"
          title="Seek +10s"
        >
          <FaForward />
        </button>
        <button
          onClick={handleToggleMute}
          aria-label="Toggle mute"
          title={muted ? "Unmute" : "Mute"}
        >
          {muted ? <FaVolumeMute /> : <FaVolumeUp />}
        </button>
      </div>
    </>
  );
};

export default YouTubePlayer;
