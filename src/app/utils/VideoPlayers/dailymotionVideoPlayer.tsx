"use client";
import React, { useMemo, useEffect } from "react";
import { useSession } from "next-auth/react";

type DailymotionProps = {
  videoId: string | number;
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
  controls?: boolean;
  className?: string;
  aspectRatio?: number;
  title?: string;
  requireAuth?: boolean;
  allowedRoles?: string[];
  redirectTo?: string;
};

const DailymotionVideoPlayer: React.FC<DailymotionProps> = ({
  videoId,
  autoplay = false,
  loop = false,
  muted = false,
  controls = true,
  className = "",
  aspectRatio = 16 / 9,
  title = "Dailymotion video",
  requireAuth = false,
  allowedRoles,
  redirectTo,
}) => {
  const { data: session, status } = useSession();

  const defaultRedirect = useMemo(() => `https://www.dailymotion.com/video/${videoId}`, [videoId]);
  const finalRedirect = redirectTo || defaultRedirect;

  useEffect(() => {
    if (!requireAuth) return;
    if (status === "loading") return;

    const isAuthenticated = !!session?.user;
    let allowed = isAuthenticated;
    if (allowed && allowedRoles && allowedRoles.length > 0) {
      const userRole = (session as any)?.user?.role;
      allowed = allowedRoles.includes(userRole);
    }

    if (!allowed && typeof window !== "undefined") {
      window.location.href = finalRedirect;
    }
  }, [requireAuth, session, status, allowedRoles, finalRedirect]);

  const paddingTop = useMemo(() => `${(1 / aspectRatio) * 100}%`, [aspectRatio]);

  const src = useMemo(() => {
    const params = new URLSearchParams();
    params.set("autoplay", autoplay ? "1" : "0");
    params.set("loop", loop ? "1" : "0");
    params.set("muted", muted ? "1" : "0");
    params.set("mute", muted ? "1" : "0");
    params.set("controls", controls ? "1" : "0");

    return `https://www.dailymotion.com/embed/video/${videoId}?${params.toString()}`;
  }, [videoId, autoplay, loop, muted, controls]);

  return (
    <div className={className} style={{ paddingTop, position: "relative", overflow: "hidden" }}>
      <iframe
        src={src}
        title={String(title)}
        style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: 0 }}
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media; web-share"
        allowFullScreen
      />
    </div>
  );
};

export default DailymotionVideoPlayer;