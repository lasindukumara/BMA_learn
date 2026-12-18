import React, { useEffect, useRef } from "react";

import * as PlyrModule from 'plyr';
import 'plyr/dist/plyr.css';

const Plyr = PlyrModule.default || PlyrModule;
type Props = {
  videoId: string; // Just the Vimeo video ID
};

const VimeoVideoPlayer2: React.FC<Props> = ({ videoId }) => {
  const playerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!playerRef.current) return;

    const player = new Plyr(playerRef.current, {
      vimeo: {
        videoId,
      },
    });

    return () => {
      player.destroy();
    };
  }, [videoId]);

  return (
    <div className="plyr__video-embed" ref={playerRef}>
      <iframe
        src={`https://player.vimeo.com/video/${videoId}?loop=false&byline=false&portrait=false`}
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
        title="Vimeo video"
      ></iframe>
    </div>
  );
};

export default VimeoVideoPlayer2;