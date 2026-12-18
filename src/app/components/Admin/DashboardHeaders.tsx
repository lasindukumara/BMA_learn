"use client";
import { ThemeSwitcher } from "@/app/utils/ThemeSwitcher";
import {
  useGetAllNotificationsQuery,
  useUpdateNotificationStatusMutation,
} from "@/redux/features/notifications/notificationsApi";
import React, { FC, useEffect, useState } from "react";
import { IoMdNotificationsOutline } from "react-icons/io";
import { io } from "socket.io-client";
import { format } from "timeago.js";

const ENDPOINT = process.env.NEXT_PUBLIC_SOCKET_SERVER_URL || "";
const socket = io(ENDPOINT, { transports: ["websocket"] });
type Props = {
  open?: boolean;
  setOpen?: any;
};

const DashboardHeaders: FC<Props> = ({ open, setOpen }) => {
  // const [open, setOpen] = useState(false);

  const { data, refetch } = useGetAllNotificationsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const [updateNotificationStatus, { isSuccess }] =
    useUpdateNotificationStatusMutation();

  const [notifications, setNotifications] = useState<any[]>([]);

  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const audioInstance = new Audio(
        "https://res.cloudinary.com/dpn7qh6xn/video/upload/v1758796211/video/new-notification-3-398649_pjd5g9.mp3",
      );
      setAudio(audioInstance);
    }
  }, []);

  const playNotificationSound = () => {
    if (audio) {
      audio.play().catch((err) => {
        console.warn("Audio playback failed:", err);
      });
    }
  };

  // const [audio] = useState(
  //   new Audio(
  //     "https://res.cloudinary.com/dpn7qh6xn/video/upload/v1758796211/video/new-notification-3-398649_pjd5g9.mp3"
  //   )
  // );

  // const playNotificationSound = () => {
  //   audio.play().catch((err) => {
  //     console.warn("Audio playback failed:", err);
  //   });
  // };

  useEffect(() => {
    if (data) {
      setNotifications(
        data.notifications.filter((item: any) => item.status === "unread"),
      );
    }

    if (isSuccess) {
      refetch();
      audio?.load();
    }
  }, [data, isSuccess]);

  useEffect(() => {
    socket.on("newNotification", (data) => {
      refetch();
      playNotificationSound();
    });
  }, []);

  const handleNotificationStatusChange = async (id: string) => {
    await updateNotificationStatus(id).unwrap();
  };

  return (
    <div className="w-full flex items-center justify-end p-6  top-5 right-0 z-50">
      <ThemeSwitcher />
      <div
        className="relative cursor-pointer m-2"
        onClick={() => setOpen(!open)}
      >
        <IoMdNotificationsOutline className="text-2xl cursor-pointer text-black dark:text-white" />
        <span className="absolute -top-2 -right-2 bg-[#3ccba0] rounded-full w-[20px] h-[20px] text-[12px] flex items-center justify-center text-white">
          {notifications && notifications.length}
        </span>
      </div>

      {open && (
        <div className="w-[350px] h-[50vh] bg-white dark:bg-[#111C43] shadow-xl absolute top-16 right-6 z-10 rounded ">
          <h5 className="text-center text-[20px] font-Poppins text-black dark:text-white p-3">
            Notifications
          </h5>
          {notifications &&
            notifications.map((item: any, index: number) => (
              <div
                key={item._id || index}
                className="w-full font-Poppins border-b border-b-[#0000000f] dark:border-b-[#ffffff47] bg-[#00000013] dark:bg-[#2d3a4e] p-2"
              >
                <div className="flex items-center justify-between">
                  <p className="text-black dark:text-white">{item.title}</p>
                  <p
                    className="text-black dark:text-white cursor-pointer hover:underline"
                    onClick={() => handleNotificationStatusChange(item._id)}
                  >
                    Mark as read
                  </p>
                </div>

                <p className="px-2 text-black dark:text-white">
                  {item.message}
                </p>

                <p className="p-2 text-black dark:text-white text-[14px]">
                  {format(item.createdAt)}
                </p>
              </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default DashboardHeaders;
