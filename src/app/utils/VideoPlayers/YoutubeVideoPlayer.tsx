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

  // Close the speed menu on outside click
  useEffect(() => {
    if (!showSpeedMenu) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        speedMenuRef.current &&
        !speedMenuRef.current.contains(event.target as Node)
      ) {
        setShowSpeedMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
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
      const percentage = (event.clientX - rect.left) / rect.width;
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

  const openFullscreen = () => {
    const element = containerRef.current as any;
    if (!element) return;
    if (element.requestFullscreen) element.requestFullscreen();
    else if (element.webkitRequestFullscreen) element.webkitRequestFullscreen();
    else if (element.msRequestFullscreen) element.msRequestFullscreen();
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="w-full  mx-auto">
      <div
        ref={containerRef}
        className="relative w-full bg-black rounded-lg overflow-hidden shadow-2xl"
        style={{ paddingTop: `${(height / width) * 100}%` }}
        onDoubleClick={(e) => {
          const target = e.target as HTMLElement;
          if (!target.closest(".control-area")) {
            e.stopPropagation();
            openFullscreen();
          }
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseMove={handleMouseMove}
        onClick={(e) => {
          const target = e.target as HTMLElement;
          if (!target.closest(".control-area")) togglePlayPause();
        }}
      >
        <div ref={playerElementRef} className="absolute top-0 left-0 w-full h-full" />

        {!isPlaying && playerReady && (
          <div className="absolute inset-0 flex items-center justify-center z-30">
            <button
              onClick={togglePlayPause}
              className="bg-black bg-opacity-60 hover:bg-opacity-80 rounded-full p-6 max-[350px]:p-3 transition-all duration-200 transform hover:scale-110"
            >
              <FaPlay className="w-12 h-12 max-[350px]:w-6 max-[350px]:h-6 text-white" />
            </button>
          </div>
        )}

        <div
          className={`absolute inset-0 z-20 transition-opacity duration-300 ${
            showControls || !isPlaying ? "opacity-100" : "opacity-0"
          }`}
        >
          <div
            className="absolute inset-0 z-10"
            onClick={togglePlayPause}
            style={{
              clipPath:
                "polygon(0% 0%, 100% 0%, 100% calc(100% - 80px), 0% calc(100% - 80px))",
            }}
          />

          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black to-transparent p-4 control-area">
            <div className="mb-4">
              <div
                className="w-full h-1 bg-gray-600 bg-opacity-50 rounded cursor-pointer group"
                onClick={handleSeek}
              >
                <div
                  className="h-full bg-red-600 rounded transition-all duration-100 relative group-hover:h-1.5"
                  style={{ width: `${progressPercentage}%` }}
                >
                  <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-3 h-3 bg-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 max-[350px]:gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePlayPause();
                  }}
                  className="hover:bg-white text-white hover:text-black hover:bg-opacity-20 rounded p-2 max-[350px]:p-1 transition-all duration-200"
                >
                  {isPlaying ? (
                    <FaPause className="w-7 h-7 max-[350px]:w-4 max-[350px]:h-4" />
                  ) : (
                    <FaPlay className="w-7 h-7 max-[350px]:w-4 max-[350px]:h-4" />
                  )}
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    restartVideo();
                  }}
                  className="hover:bg-white text-white hover:text-black hover:bg-opacity-20 rounded p-2 max-[350px]:p-1 transition-all duration-200"
                >
                  <FaRedo className="w-5 h-5 max-[350px]:w-3 max-[350px]:h-3" />
                </button>

                <div className="flex items-center gap-2 max-[350px]:gap-1 group">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMute();
                    }}
                    className="hover:bg-white text-white hover:text-black hover:bg-opacity-20 rounded p-2 max-[350px]:p-1 transition-all duration-200"
                  >
                    {isMuted ? (
                      <FaVolumeMute className="w-5 h-5 max-[350px]:w-3 max-[350px]:h-3" />
                    ) : volume > 50 ? (
                      <FaVolumeUp className="w-5 h-5 max-[350px]:w-3 max-[350px]:h-3" />
                    ) : (
                      <FaVolumeDown className="w-5 h-5 max-[350px]:w-3 max-[350px]:h-3" />
                    )}
                  </button>

                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={isMuted ? 0 : volume}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => handleVolumeChange(parseInt(e.target.value, 10))}
                    className="w-20 max-[350px]:w-10 h-1 bg-gray-600 bg-opacity-50 rounded-lg appearance-none cursor-pointer volume-slider"
                  />
                </div>

                <div className="text-white text-sm max-[350px]:text-[10px] font-mono ml-2 max-[350px]:ml-1">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </div>
              </div>

              <div className="flex items-center gap-2 max-[350px]:gap-0.5">
                <div className="relative" ref={speedMenuRef}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowSpeedMenu((prev) => !prev);
                    }}
                    className="hover:bg-white hover:bg-opacity-20 rounded p-2 max-[350px]:p-1 transition-all duration-200 flex items-center gap-1"
                  >
                    <FaCog className="w-4 h-4 max-[350px]:w-3 max-[350px]:h-3 text-white" />
                    <span className="text-white text-sm max-[350px]:text-[10px] font-medium">
                      {playbackRate}x
                    </span>
                  </button>

                  {showSpeedMenu && (
                    <div className="absolute bottom-full right-0 mb-2 bg-black bg-opacity-90 rounded p-2 min-w-[80px] max-[350px]:min-w-[60px] z-50">
                      {PLAYBACK_RATES.map((speed) => (
                        <button
                          key={speed}
                          onClick={(e) => {
                            e.stopPropagation();
                            changePlaybackRate(speed);
                          }}
                          className={`block w-full text-left px-3 py-1 max-[350px]:px-2 max-[350px]:py-0.5 text-sm max-[350px]:text-[10px] rounded transition-colors ${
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
                    openFullscreen();
                  }}
                  className="hover:bg-white hover:bg-opacity-20 rounded p-2 max-[350px]:p-1 transition-all duration-200"
                >
                  <FaExpand className="w-5 h-5 max-[350px]:w-3 max-[350px]:h-3 text-white" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {!playerReady && (
          <div className="absolute inset-0 flex items-center justify-center z-20 bg-black bg-opacity-50">
            <FaSpinner className="animate-spin h-12 w-12 text-white" />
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