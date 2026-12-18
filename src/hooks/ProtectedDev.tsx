import { useEffect } from "react";
import { redirect } from "next/navigation";

export default function ProtectedDev({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const threshold = 160;
    const start = performance.now();
    debugger; // pauses if DevTools are open
    const end = performance.now();

    if (end - start > threshold) {
      window.location.href = "/"; // or use redirect if SSR
    }
  }, []);

  return children;
}