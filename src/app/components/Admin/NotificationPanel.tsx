"use client";

import React, { FC, useState } from "react";
import { format } from "timeago.js";
import {
  AiOutlineBell,
  AiOutlineCheck,
  AiOutlineCheckCircle,
  AiOutlineClockCircle,
} from "react-icons/ai";

export type NotificationItem = {
  _id: string;
  title: string;
  message: string;
  createdAt?: string;
  status?: string;
};

type NotificationPanelProps = {
  isOpen: boolean;
  notifications: NotificationItem[];
  onMarkAsRead: (id: string) => void | Promise<void>;
};

const formatTimeAgo = (dateStr?: string) => {
  if (!dateStr) return "";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "";
  return format(parsed);
};

const NotificationPanel: FC<NotificationPanelProps> = ({
  isOpen,
  notifications,
  onMarkAsRead,
}) => {
  const [markingIds, setMarkingIds] = useState<Record<string, boolean>>({});
  const [isMarkingAll, setIsMarkingAll] = useState(false);

  if (!isOpen) return null;

  const handleMarkSingle = async (id: string) => {
    if (!id || markingIds[id] || isMarkingAll) return;

    setMarkingIds((prev) => ({ ...prev, [id]: true }));
    try {
      await Promise.resolve(onMarkAsRead(id));
    } finally {
      setMarkingIds((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  const handleMarkAll = async () => {
    if (notifications.length === 0 || isMarkingAll) return;

    setIsMarkingAll(true);
    try {
      await Promise.allSettled(
        notifications.map((item) => Promise.resolve(onMarkAsRead(item._id)))
      );
    } finally {
      setIsMarkingAll(false);
    }
  };

  return (
    <div
      role="region"
      aria-label="Notifications"
      className="absolute -right-10 sm:right-0 top-full mt-2.5 z-50 w-[min(23rem,calc(100vw-1.5rem))] rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-xl overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/80">
        <div className="flex items-center gap-2">
          <AiOutlineBell size={17} className="text-[#37a39a]" />
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            Notifications
          </h3>
          {notifications.length > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-[#37a39a] dark:bg-teal-950/60">
              {notifications.length}
            </span>
          )}
        </div>

        {notifications.length > 1 && (
          <button
            type="button"
            disabled={isMarkingAll}
            onClick={handleMarkAll}
            className="text-xs font-medium text-[#37a39a] hover:underline disabled:opacity-40 transition-opacity cursor-pointer"
          >
            {isMarkingAll ? "Clearing..." : "Mark all read"}
          </button>
        )}
      </div>

      {/* Scrollable Notification Feed */}
      <div className="max-h-[60vh] overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="py-12 px-4 flex flex-col items-center justify-center text-center">
            <div className="h-11 w-11 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2.5">
              <AiOutlineCheckCircle size={22} />
            </div>
            <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
              You&apos;re all caught up
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              No unread notifications right now.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
            {notifications.map((item, index) => {
              const isMarking = Boolean(markingIds[item._id]) || isMarkingAll;
              const timeAgo = formatTimeAgo(item.createdAt);

              return (
                <li
                  key={item._id || index}
                  className="p-4 hover:bg-neutral-50 dark:hover:bg-neutral-900/60 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    {/* Unread Indicator Dot */}
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-[#37a39a] shrink-0" />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 leading-snug break-words">
                          {item.title}
                        </p>

                        <button
                          type="button"
                          disabled={isMarking}
                          onClick={() => handleMarkSingle(item._id)}
                          title="Mark as read"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium text-[#37a39a] hover:bg-teal-50 dark:hover:bg-teal-950/50 disabled:opacity-40 transition-colors cursor-pointer shrink-0"
                        >
                          <AiOutlineCheck size={12} />
                          {isMarking ? "Saving..." : "Read"}
                        </button>
                      </div>

                      <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1 leading-relaxed break-words">
                        {item.message}
                      </p>

                      {timeAgo && (
                        <p className="inline-flex items-center gap-1 text-[11px] text-neutral-400 dark:text-neutral-500 mt-2">
                          <AiOutlineClockCircle size={11} />
                          {timeAgo}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default NotificationPanel;