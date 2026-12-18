"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  FaPlay,
  FaPause,
  FaRedo,
  FaVolumeUp,
  FaVolumeMute,
  FaVolumeDown,
  FaExpand,
  FaCompress,
  FaSpinner,
  FaCog,
} from "react-icons/fa";

declare global {
  interface Window {
    YT: {
      Player: new (elementId: string, config: any) => YTPlayer;
      PlayerState: {
        UNSTARTED: number;
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
        BUFFERING: number;
        CUED: number;
      };
      ready: (callback: () => void) => void;
    };
    onYouTubeIframeAPIReady: () => void;
  }
}

interface YTPlayer {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number): void;
  getCurrentTime(): number;
  getDuration(): number;
  setVolume(volume: number): void;
  getVolume(): number;
  mute(): void;
  unMute(): void;
  isMuted(): boolean;
  getPlayerState(): number;
  setPlaybackRate(rate: number): void;
  getPlaybackRate(): number;
  getAvailablePlaybackRates(): number[];
}

interface YouTubePlayerProps {
  videoId?: string;
  width?: number;
  height?: number;
}

const PLAYBACK_RATES = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const CONTROLS_HIDE_DELAY_MS = 3000;

const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

const getFullscreenElement = () => {
  const d = document as any;
  return d.fullscreenElement || d.webkitFullscreenElement || null;
};

const YouTubePlayer: React.FC<YouTubePlayerProps> = ({
  videoId = "Ayu4H2O9DVQ",
  width = 1280,
  height = 720,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(50);
  const [isMuted, setIsMuted] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isPseudoFullscreen, setIsPseudoFullscreen] = useState(false);

  const isFullscreen = isNativeFullscreen || isPseudoFullscreen;

  const playerRef = useRef<YTPlayer | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const playerElementRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speedMenuRef = useRef<HTMLDivElement>(null);

  const stopTimeUpdate = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startTimeUpdate = useCallback(() => {
    stopTimeUpdate();
    intervalRef.current = setInterval(() => {
      if (!playerRef.current) return;
      try {
        setCurrentTime(playerRef.current.getCurrentTime() || 0);
        setDuration(playerRef.current.getDuration() || 0);
      } catch {
        // player not ready yet
      }
    }, 1000);
  }, [stopTimeUpdate]);

  const onPlayerReady = useCallback(
    (event: { target: YTPlayer }) => {
      setPlayerReady(true);
      try {
        setDuration(event.target.getDuration() || 0);
        setVolume(event.target.getVolume() || 50);
        setPlaybackRate(event.target.getPlaybackRate() || 1);
        startTimeUpdate();
      } catch (error) {
        console.error("Error getting player info:", error);
      }
    },
    [startTimeUpdate]
  );

  const onPlayerStateChange = useCallback(
    (event: { data: number }) => {
      if (typeof window === "undefined" || !window.YT) return;
      const states = window.YT.PlayerState;

      switch (event.data) {
        case states.PLAYING:
          setIsPlaying(true);
          startTimeUpdate();
          break;
        case states.PAUSED:
        case states.ENDED:
          setIsPlaying(false);
          stopTimeUpdate();
          break;
        default:
          break;
      }
    },
    [startTimeUpdate, stopTimeUpdate]
  );

  const onPlayerError = (event: { data: number }) => {
    console.error("YouTube Player Error:", event.data);
  };

  const initializePlayer = useCallback(() => {
    if (typeof window === "undefined" || !window.YT?.Player) return;

    const playerId = `youtube-player-${Math.random().toString(36).slice(2, 11)}`;
    if (playerElementRef.current) {
      playerElementRef.current.id = playerId;
    }

    try {
      playerRef.current = new window.YT.Player(playerId, {
        height: "100%",
        width: "100%",
        videoId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          showinfo: 0,
          iv_load_policy: 3,
          disablekb: 1,
          enablejsapi: 1,
          playsinline: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: onPlayerReady,
          onStateChange: onPlayerStateChange,
          onError: onPlayerError,
        },
      });
    } catch (error) {
      console.error("Error initializing YouTube player:", error);
    }
  }, [videoId, onPlayerReady, onPlayerStateChange]);

  useEffect(() => {
    const loadYouTubeAPI = () => {
      if (typeof window === "undefined") return;

      if (window.YT?.Player) {
        initializePlayer();
        return;
      }

      if (document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        window.onYouTubeIframeAPIReady = initializePlayer;
        return;
      }

      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      window.onYouTubeIframeAPIReady = initializePlayer;
      document.body.appendChild(script);
    };

    loadYouTubeAPI();

    return () => {
      stopTimeUpdate();
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [initializePlayer, stopTimeUpdate]);

  // Sync fullscreen state (covers Esc key / browser UI exits)
  useEffect(() => {
    const onChange = () =>
      setIsNativeFullscreen(getFullscreenElement() === containerRef.current);
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, []);

  // Esc + scroll lock for CSS fallback fullscreen
  useEffect(() => {
    if (!isPseudoFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsPseudoFullscreen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [isPseudoFullscreen]);

  // Close the speed menu on outside click
  useEffect(() => {
    if (!showSpeedMenu) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (
        speedMenuRef.current &&
        !speedMenuRef.current.contains(event.target as Node)
      ) {
        setShowSpeedMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [showSpeedMenu]);

  const resetControlsTimeout = useCallback((delay: number) => {
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => setShowControls(false), delay);
  }, []);

  const handleMouseEnter = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
  };

  const handleMouseLeave = () => {
    setShowControls(true);
    resetControlsTimeout(2000);
  };

  const handleMouseMove = () => {
    setShowControls(true);
    resetControlsTimeout(CONTROLS_HIDE_DELAY_MS);
  };

  const togglePlayPause = () => {
    if (!playerRef.current || !playerReady) return;
    try {
      isPlaying ? playerRef.current.pauseVideo() : playerRef.current.playVideo();
    } catch (error) {
      console.error("Error toggling play/pause:", error);
    }
  };

  const restartVideo = () => {
    if (!playerRef.current || !playerReady) return;
    try {
      playerRef.current.seekTo(0);
      playerRef.current.playVideo();
    } catch (error) {
      console.error("Error restarting video:", error);
    }
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    if (!playerRef.current || !playerReady) return;
    try {
      playerRef.current.setVolume(newVolume);
      setIsMuted(newVolume === 0);
    } catch (error) {
      console.error("Error changing volume:", error);
    }
  };

  const toggleMute = () => {
    if (!playerRef.current || !playerReady) return;
    try {
      if (isMuted) {
        playerRef.current.unMute();
        setVolume(playerRef.current.getVolume() || 50);
        setIsMuted(false);
      } else {
        playerRef.current.mute();
        setIsMuted(true);
      }
    } catch (error) {
      console.error("Error toggling mute:", error);
    }
  };

  const handleSeek = (event: React.MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    if (!playerRef.current || !playerReady || duration <= 0) return;
    try {
      const rect = event.currentTarget.getBoundingClientRect();
      const percentage = Math.min(
        1,
        Math.max(0, (event.clientX - rect.left) / rect.width)
      );
      const newTime = percentage * duration;
      playerRef.current.seekTo(newTime);
      setCurrentTime(newTime);
    } catch (error) {
      console.error("Error seeking:", error);
    }
  };

  const changePlaybackRate = (rate: number) => {
    if (!playerRef.current || !playerReady) return;
    try {
      playerRef.current.setPlaybackRate(rate);
      setPlaybackRate(rate);
      setShowSpeedMenu(false);
    } catch (error) {
      console.error("Error changing playback rate:", error);
    }
  };

  const toggleFullscreen = () => {
    const element = containerRef.current as any;
    const doc = document as any;
    if (!element) return;

    // Exit
    if (getFullscreenElement()) {
      (doc.exitFullscreen || doc.webkitExitFullscreen)?.call(doc);
      return;
    }
    if (isPseudoFullscreen) {
      setIsPseudoFullscreen(false);
      return;
    }

    // Enter (CSS fallback for browsers without element fullscreen, e.g. iPhone Safari)
    const request = element.requestFullscreen || element.webkitRequestFullscreen;
    if (request) {
      Promise.resolve(request.call(element)).catch(() =>
        setIsPseudoFullscreen(true)
      );
    } else {
      setIsPseudoFullscreen(true);
    }
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;
  const controlBtn =
    "hover:bg-white hover:bg-opacity-20 text-white rounded p-1.5 sm:p-2 transition-all duration-200";
  const iconSm = "w-4 h-4 sm:w-5 sm:h-5";

  return (
    <div className="w-full mx-auto">
      <div
        ref={containerRef}
        className={`relative w-full bg-black overflow-hidden shadow-2xl ${
          isFullscreen ? "h-full" : "rounded-lg"
        } ${isPseudoFullscreen ? "fixed inset-0 z-[9999] h-[100dvh]" : ""}`}
        style={isFullscreen ? undefined : { aspectRatio: `${width} / ${height}` }}
        onDoubleClick={(e) => {
          const target = e.target as HTMLElement;
          if (!target.closest(".control-area")) {
            e.stopPropagation();
            toggleFullscreen();
          }
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseMove={handleMouseMove}
        onTouchStart={handleMouseMove}
        onClick={(e) => {
          const target = e.target as HTMLElement;
          if (!target.closest(".control-area")) togglePlayPause();
        }}
      >
        <div ref={playerElementRef} className="absolute inset-0 w-full h-full" />

        {!isPlaying && playerReady && (
          <div className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none">
            <button
              onClick={(e) => {
                e.stopPropagation();
                togglePlayPause();
              }}
              className="pointer-events-auto bg-black bg-opacity-60 hover:bg-opacity-80 rounded-full p-4 sm:p-6 transition-all duration-200 hover:scale-110"
            >
              <FaPlay className="w-8 h-8 sm:w-12 sm:h-12 text-white" />
            </button>
          </div>
        )}

        <div
          className={`absolute inset-0 z-20 transition-opacity duration-300 ${
            showControls || !isPlaying ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/80 to-transparent px-2 pb-2 pt-6 sm:p-4 control-area">
            {/* Progress */}
            <div
              className="w-full py-2 cursor-pointer group mb-1 sm:mb-2"
              onClick={handleSeek}
            >
              <div className="w-full h-1 bg-gray-600 bg-opacity-50 rounded group-hover:h-1.5 transition-all">
                <div
                  className="h-full bg-red-600 rounded transition-all duration-100 relative"
                  style={{ width: `${progressPercentage}%` }}
                >
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-red-600 rounded-full opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-1 sm:gap-3">
              <div className="flex items-center gap-0.5 sm:gap-3 min-w-0">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePlayPause();
                  }}
                  className={controlBtn}
                >
                  {isPlaying ? (
                    <FaPause className="w-5 h-5 sm:w-7 sm:h-7" />
                  ) : (
                    <FaPlay className="w-5 h-5 sm:w-7 sm:h-7" />
                  )}
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    restartVideo();
                  }}
                  className={controlBtn}
                >
                  <FaRedo className={iconSm} />
                </button>

                <div className="flex items-center gap-1 sm:gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMute();
                    }}
                    className={controlBtn}
                  >
                    {isMuted ? (
                      <FaVolumeMute className={iconSm} />
                    ) : volume > 50 ? (
                      <FaVolumeUp className={iconSm} />
                    ) : (
                      <FaVolumeDown className={iconSm} />
                    )}
                  </button>

                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={isMuted ? 0 : volume}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => handleVolumeChange(parseInt(e.target.value, 10))}
                    className="hidden sm:block w-16 md:w-20 h-1 bg-gray-600 bg-opacity-50 rounded-lg appearance-none cursor-pointer volume-slider"
                  />
                </div>

                <div className="text-white text-[11px] sm:text-sm font-mono ml-1 sm:ml-2 whitespace-nowrap">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </div>
              </div>

              <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
                <div className="relative" ref={speedMenuRef}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowSpeedMenu((prev) => !prev);
                    }}
                    className={`${controlBtn} flex items-center gap-1`}
                  >
                    <FaCog className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="text-xs sm:text-sm font-medium">
                      {playbackRate}x
                    </span>
                  </button>

                  {showSpeedMenu && (
                    <div className="absolute bottom-full right-0 mb-2 bg-black bg-opacity-90 rounded p-1 sm:p-2 min-w-[64px] sm:min-w-[80px] max-h-[40vh] overflow-y-auto z-50">
                      {PLAYBACK_RATES.map((speed) => (
                        <button
                          key={speed}
                          onClick={(e) => {
                            e.stopPropagation();
                            changePlaybackRate(speed);
                          }}
                          className={`block w-full text-left px-2 py-1 sm:px-3 text-xs sm:text-sm rounded transition-colors ${
                            playbackRate === speed
                              ? "bg-red-600 text-white"
                              : "text-gray-300 hover:bg-gray-700 hover:text-white"
                          }`}
                        >
                          {speed}x
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFullscreen();
                  }}
                  className={controlBtn}
                  aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                  title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                >
                  {isFullscreen ? (
                    <FaCompress className={iconSm} />
                  ) : (
                    <FaExpand className={iconSm} />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {!playerReady && (
          <div className="absolute inset-0 flex items-center justify-center z-40 bg-black bg-opacity-50">
            <FaSpinner className="animate-spin h-8 w-8 sm:h-12 sm:w-12 text-white" />
          </div>
        )}
      </div>

      <style jsx>{`
        .volume-slider::-webkit-slider-thumb {
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #ef4444;
          cursor: pointer;
        }
        .volume-slider::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #ef4444;
          cursor: pointer;
          border: none;
        }
      `}</style>
    </div>
  );
};

export default YouTubePlayer;