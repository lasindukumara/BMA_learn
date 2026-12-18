"use client";
import React, { useMemo, useEffect } from "react";
import { useSession } from "next-auth/react";

type Props = {
  /** The numeric or string Vimeo video id (required) */
  videoId: string | number;
  /** Play automatically (note: many browsers block autoplay unless muted) */
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
  controls?: boolean;
  /** CSS class to apply to outer wrapper */
  className?: string;
  /** Aspect ratio expressed as width/height (defaults to 16/9) */
  aspectRatio?: number;
  /** iframe title for accessibility */
  title?: string;
  /** If true, user must be authenticated to view. If access denied, user is redirected to `redirectTo` (default: Vimeo watch page) */
  requireAuth?: boolean;
  /** Allowed roles (if provided, user must have one of these roles in session.user.role) */
  allowedRoles?: string[];
  /** Where to redirect when access is denied. Defaults to the public Vimeo page for the video. */
  redirectTo?: string;
};

const VimeoVideoPlayer: React.FC<Props> = ({
  videoId,
  autoplay = false,
  loop = false,
  muted = false,
  controls = true,
  className = "",
  aspectRatio = 16 / 9,
  title = "Vimeo video",
  requireAuth = false,
  allowedRoles,
  redirectTo,
}) => {
  const { data: session, status } = useSession();

  // compute default redirect (public Vimeo watch URL)
  const defaultRedirect = useMemo(() => `https://vimeo.com/${videoId}`, [videoId]);
  const finalRedirect = redirectTo || defaultRedirect;

  // If auth is required, check and redirect if not allowed.
  useEffect(() => {
    if (!requireAuth) return;

    // If session is still loading, do nothing yet
    if (status === "loading") return;

    const isAuthenticated = !!session?.user;

    let allowed = isAuthenticated;
    if (allowed && allowedRoles && allowedRoles.length > 0) {
      const userRole = (session as any)?.user?.role;
      allowed = allowedRoles.includes(userRole);
    }

    if (!allowed) {
      // Redirect to Vimeo (open in same tab)
      if (typeof window !== "undefined") {
        window.location.href = finalRedirect;
      }
    }
  }, [requireAuth, session, status, allowedRoles, finalRedirect]);
  // padding-top percent for responsive container (e.g. 56.25% for 16:9)
  const paddingTop = useMemo(() => `${(1 / aspectRatio) * 100}%`, [aspectRatio]);

  const src = useMemo(() => {
    const params = new URLSearchParams();
    params.set("autoplay", autoplay ? "1" : "0");
    params.set("loop", loop ? "1" : "0");
    params.set("muted", muted ? "1" : "0");
    params.set("controls", controls ? "1" : "0");
    // optional: add dnt=1 to avoid tracking overlay, badge=0 to hide Vimeo badge
    params.set("badge", "0");
    return `https://player.vimeo.com/video/${videoId}?${params.toString()}`;
  }, [videoId, autoplay, loop, muted, controls]);

  return (
    <div
      className={className}
      style={{ paddingTop, position: "relative", overflow: "hidden" }}
    >
      <iframe
        src={src}
        title={String(title)}
        style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: 0 }}
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        allowFullScreen
      />
    </div>
  );
};

export default VimeoVideoPlayer;