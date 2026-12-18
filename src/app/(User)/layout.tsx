"use client";
import { useLoadUserQuery } from "../../redux/features/api/apiSlice";
import Loader from ".././components/Loader/Loader";
import { useEffect } from "react";
import { io } from "socket.io-client";
import Footer from ".././components/Footer";
import { AdUnit } from ".././utils/AdUnit";
import Protected from "@/hooks/useProtected";

const ENDPOINT = process.env.NEXT_PUBLIC_SOCKET_SERVER_URL || "";
const socket = io(ENDPOINT, { transports: ["websocket"] });

export default function PagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Protected>       {children} <Footer />
      </Protected>


    </>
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
