import React, { FC, useEffect, useState } from "react";
import axios from "axios";
import YouTubePlayer from "./VideoPlayers/YoutubeVideoPlayer";
// import YouTubePlayer from "./VideoPlayers/YoutubeVideoPlayer2 copy";
import DailymotionVideoPlayer from "./VideoPlayers/dailymotionVideoPlayer";
import VimeoVideoPlayer from "./VideoPlayers/VimeoVideoPlayer";
import HlsPlayer from "./VideoPlayers/HlsPlayer";

type Props = {
  videoUrl: string;
  title: string;
};

type VdoCipherData = {
  otp: string;
  playbackInfo: string;
};

const CoursePlayer: FC<Props> = ({ videoUrl, title }) => {
  const [url, setUrl] = useState("");
  const [videoData, setVideoData] = useState<VdoCipherData>({
    otp: "",
    playbackInfo: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!videoUrl) return;

    const prefixMap: Record<string, string> = {
      YT$: "YouTube",
      Vimeo$: "Vimeo",
      Dailymotion$: "Dailymotion",
      Hls$: "Hls",
    };

    const matchedPrefix = Object.keys(prefixMap).find((prefix) =>
      videoUrl.startsWith(prefix)
    );

    if (matchedPrefix) {
      setUrl(videoUrl.replace(matchedPrefix, ""));
      setVideoData({ otp: "", playbackInfo: "" }); // Clear VdoCipher data
    } else {
      const fetchOTP = async () => {
        try {
          setLoading(true);
          const URLVdoCipherOTP = `${process.env.NEXT_PUBLIC_SERVER_URL}getVdoCipherOTP`;
          const res = await axios.post(URLVdoCipherOTP, { videoId: videoUrl });
          setVideoData(res.data);
        } catch (error) {
          console.error("Failed to fetch OTP:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchOTP();
      setUrl(""); // Clear platform-specific URL
    }
  }, [videoUrl]);

  if (!videoUrl) return null;

  return (
    <div key={videoUrl}>
      {videoUrl.startsWith("YT$") && <YouTubePlayer videoId={url} />}
      {videoUrl.startsWith("Vimeo$") && <VimeoVideoPlayer videoId={url} />}
      {videoUrl.startsWith("Dailymotion$") && <DailymotionVideoPlayer videoId={url} />}
      {videoUrl.startsWith("Hls$") && <HlsPlayer src={url} />}
      {!videoUrl.startsWith("YT$") &&
        !videoUrl.startsWith("Vimeo$") &&
        !videoUrl.startsWith("Dailymotion$") &&
        !videoUrl.startsWith("Hls$") && (
          <div style={{ paddingTop: "41%", position: "relative", overflow: "hidden" }}>
            {loading ? (
              <div
                style={{
                  position: "absolute",
                  top: "45%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                }}
              >
                <p>Loading video...</p>
              </div>
            ) : (
              videoData.otp &&
              videoData.playbackInfo && (
                <iframe
                  src={`https://player.vdocipher.com/v2/?otp=${videoData.otp}&playbackInfo=${videoData.playbackInfo}&player=QimAXgtsmVvERTvb`}
                  style={{
                    border: 0,
                    width: "100%",
                    height: "100%",
                    position: "absolute",
                    top: 0,
                    left: 0,
                  }}
                  allowFullScreen
                  allow="encrypted-media"
                />
              )
            )}
          </div>
        )}
    </div>
  );
};

export default CoursePlayer;