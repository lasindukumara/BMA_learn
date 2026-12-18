"use client";
import "./globals.css";
import { Poppins } from "next/font/google";
import { Josefin_Sans } from "next/font/google";
import { ThemeProvider } from "./utils/theme-provider";
import { Toaster } from "react-hot-toast";
import { Providers } from "./Provider";
import { SessionProvider } from "next-auth/react";
import { useLoadUserQuery } from "../redux/features/api/apiSlice";
import { useEffect } from "react";
import { io } from "socket.io-client";
import Script from "next/script";
import { AdUnit } from "./utils/AdUnit";
import ClientToaster from "./utils/ClientToaster";
const ENDPOINT = process.env.NEXT_PUBLIC_SOCKET_SERVER_URL || "";
const socket = io(ENDPOINT, { transports: ["websocket"] });
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-Poppins",
});
const josefin = Josefin_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-Josefin",
});
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${poppins.variable} ${josefin.variable} !bg-white dark:bg-gradient-to-b dark:from-gray-900 dark:to-black duration-300`}
      >
        {" "}
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3924310338509450"
          crossOrigin="anonymous"
        />
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Providers>
            <SessionProvider>
              <Custom>{children}</Custom>
              <ClientToaster /> 
              {/* <Toaster position="bottom-right" reverseOrder={false} /> */}
            </SessionProvider>
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
const Custom: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useEffect(() => {
    socket.on("connect", () => {
      console.log("✅ Connected to server");
    });
  }, []);
  // return <>{isLoading ? <Loader /> : <>{children} </>}</>;
  return <>{children} </>;
};
