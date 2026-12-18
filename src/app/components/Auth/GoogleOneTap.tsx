"use client";

import React, { FC, useCallback, useEffect, useRef } from "react";
import Script from "next/script";
import { useSelector } from "react-redux";
import { useSocialAuthMutation } from "@/redux/Auth/authApi";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
            use_fedcm_for_prompt?: boolean;
            context?: "signin" | "signup" | "use";
          }) => void;
          prompt: () => void;
          cancel: () => void;
        };
      };
    };
  }
}

type Props = {
  disabled?: boolean;
};

const GoogleOneTap: FC<Props> = ({ disabled = false }) => {
  const { user } = useSelector((state: any) => state.auth);
  const [socialAuth] = useSocialAuthMutation();
  const initializedRef = useRef(false);

  const handleCredentialResponse = useCallback(
    async (response: { credential: string }) => {
      if (!response?.credential) return;

      // Decode JWT payload for legacy compatibility while sending the raw credential for backend verification
      const base64Url = response.credential.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const payload = JSON.parse(window.atob(base64));

      await socialAuth({
        credential: response.credential,
        email: payload.email,
        name: payload.name,
        avatar: payload.picture,
      });
    },
    [socialAuth]
  );

  const startOneTap = useCallback(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId || user || disabled || !window.google?.accounts?.id) return;

    if (!initializedRef.current) {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
        use_fedcm_for_prompt: true,
        context: "signin",
      });
      initializedRef.current = true;
    }

    window.google.accounts.id.prompt();
  }, [user, disabled, handleCredentialResponse]);

  useEffect(() => {
    if (user || disabled) {
      window.google?.accounts?.id?.cancel();
      return;
    }

    startOneTap();

    return () => {
      window.google?.accounts?.id?.cancel();
    };
  }, [user, disabled, startOneTap]);

  if (user) return null;

  return (
    <Script
      src="https://accounts.google.com/gsi/client"
      strategy="afterInteractive"
      onLoad={startOneTap}
    />
  );
};

export default GoogleOneTap;