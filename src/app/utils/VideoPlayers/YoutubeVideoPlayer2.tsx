import React, { useEffect, useRef } from "react";
import * as PlyrModule from "plyr";
// TypeScript may complain about side-effect CSS imports if no declarations exist.
// @ts-ignore: Allow importing CSS without type declarations
import "plyr/dist/plyr.css";
import "./test.css";

const Plyr = PlyrModule.default || PlyrModule;

// YouTube Player Component
type YouTubePlayerProps = {
  videoId: string; // Just the YouTube video ID
};

export const YoutubeVideoPlayer: React.FC<YouTubePlayerProps> = ({
  videoId,
}) => {
  const playerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!playerRef.current) return;

    const player = new Plyr(playerRef.current, {
      youtube: {
        noCookie: true,
        rel: 0,
        showinfo: 0,
        iv_load_policy: 3,
        modestbranding: 0,
      },
    });

    return () => {
      player.destroy();
    };
  }, [videoId]);

  return (
    <>
      <div className="">
        <div className="plyr__video-embed yt-embed-holder" ref={playerRef}>
          <iframe
            id="ytPlayer"
            width="560"
            height="315"
            src="https://www.youtube.com/embed/6McwoOc4rYo?autoplay=1&mute=0&loop=1&playlist=6McwoOc4rYo&controls=0&color=white&modestbranding=0&rel=0&playsinline=1&enablejsapi=1"
            title="YouTube video player"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          ></iframe>
          {/* <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?origin=https://plyr.io&iv_load_policy=3&modestbranding=1&playsinline=1&showinfo=0&rel=0&enablejsapi=1`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title="YouTube video"
          ></iframe> */}
        </div>
      </div>
    </>
  );
};

export default YoutubeVideoPlayer;
