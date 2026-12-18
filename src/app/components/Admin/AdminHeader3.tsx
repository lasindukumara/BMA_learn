"use client";

import React, { FC, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { HiOutlineUserCircle, HiOutlineMenuAlt3 } from "react-icons/hi";
import { IoMdNotificationsOutline } from "react-icons/io";
import { AiOutlineRight } from "react-icons/ai";
import CustomModal from "@/app/utils/CustomModal";
import Login from "@/app/components/Auth/Login";
import Signup from "@/app/components/Auth/Signup";
import Verification from "@/app/components/Auth/Verification";
import ThemeSwitcher from "@/app/utils/ThemeSwitcher";
import NotificationPanel from "./NotificationPanel";
import {
  useGetAllNotificationsQuery,
  useUpdateNotificationStatusMutation,
} from "@/redux/features/notifications/notificationsApi";

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  route: string;
  setRoute: (route: string) => void;
  onMenuToggle?: () => void;
};

interface RootState {
  auth: {
    user: {
      name?: string;
      email?: string;
      role?: string;
      avatar?: string | { url?: string };
    } | null;
  };
}

const MODAL_ROUTES = {
  LOGIN: "Login",
  SIGNUP: "Sign-Up",
  VERIFICATION: "Verification",
} as const;

const MODAL_COMPONENTS = {
  [MODAL_ROUTES.LOGIN]: Login,
  [MODAL_ROUTES.SIGNUP]: Signup,
  [MODAL_ROUTES.VERIFICATION]: Verification,
};

const formatSegmentLabel = (segment: string) => {
  let decoded = segment;
  try {
    decoded = decodeURIComponent(segment);
  } catch {
    decoded = segment;
  }
  return decoded.replace(/[._-]+/g, " ").trim();
};

const resolveAvatarUrl = (avatar?: string | { url?: string }): string => {
  if (!avatar) return "";
  if (typeof avatar === "string") return avatar;
  return avatar.url || "";
};

const AdminHeader: FC<Props> = ({
  open,
  setOpen,
  route,
  setRoute,
  onMenuToggle,
}) => {
  const pathname = usePathname() || "";
  const { user } = useSelector((state: RootState) => state.auth);

  const [mounted, setMounted] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Skip RTK Query during static prerender; fetch once mounted on client
  const { data, refetch } = useGetAllNotificationsQuery(undefined, {
    skip: !mounted,
    refetchOnMountOrArgChange: true,
  });

  const [updateNotificationStatus] = useUpdateNotificationStatusMutation();

  const unreadNotifications = useMemo(() => {
    if (!Array.isArray(data?.notifications)) return [];
    return data.notifications.filter((item: any) => item.status === "unread");
  }, [data]);

  const handleNotificationStatusChange = useCallback(
    async (id: string) => {
      try {
        await updateNotificationStatus(id).unwrap();
        refetch();
      } catch (error: any) {
        toast.error(error?.data?.message || "Failed to update notification.");
      }
    },
    [updateNotificationStatus, refetch]
  );

  // Build readable breadcrumbs from pathname
  const breadcrumbs = useMemo(() => {
    const parts = pathname.split("/").filter(Boolean);
    const trail = parts.slice(1);
    return {
      parents: trail.slice(0, -1).map(formatSegmentLabel),
      current:
        trail.length > 0
          ? formatSegmentLabel(trail[trail.length - 1])
          : "Dashboard",
    };
  }, [pathname]);

  // Close notification dropdown on route change
  useEffect(() => {
    setIsNotificationOpen(false);
  }, [pathname]);

  // Reset avatar fallback when avatar URL changes
  const avatarUrl = resolveAvatarUrl(user?.avatar);
  useEffect(() => {
    setAvatarError(false);
  }, [avatarUrl]);

  // Close dropdown/modal on Escape
  useEffect(() => {
    if (!open && !isNotificationOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsNotificationOpen(false);
        setOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, isNotificationOpen, setOpen]);

  // Close notification panel when clicking outside
  useEffect(() => {
    if (!isNotificationOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(e.target as Node)
      ) {
        setIsNotificationOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isNotificationOpen]);

  const openAuth = useCallback(() => setOpen(true), [setOpen]);
  const CurrentModal = MODAL_COMPONENTS[route as keyof typeof MODAL_COMPONENTS];
  const showAvatar = Boolean(avatarUrl) && !avatarError;
  const unreadCount = unreadNotifications.length;

  return (
    <>
      <div
        role="banner"
        className="w-full h-16 px-4 sm:px-6 flex items-center justify-between gap-4 bg-white/90 dark:bg-neutral-950/90 backdrop-blur-md text-neutral-900 dark:text-neutral-100 transition-colors"
      >
        {/* Left: Optional Mobile Toggle + Breadcrumb Trail */}
        <div className="flex items-center gap-3 min-w-0">
          {onMenuToggle && (
            <button
              type="button"
              onClick={onMenuToggle}
              aria-label="Toggle navigation sidebar"
              className="md:hidden p-2 -ml-1 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer shrink-0"
            >
              <HiOutlineMenuAlt3 size={22} />
            </button>
          )}

          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0"
          >
            <span className="hidden sm:inline font-medium text-neutral-500 dark:text-neutral-400 shrink-0">
              Admin
            </span>

            {breadcrumbs.parents.map((segment, idx) => (
              <React.Fragment key={`${segment}-${idx}`}>
                <AiOutlineRight
                  size={11}
                  className="hidden sm:inline text-neutral-400 dark:text-neutral-600 shrink-0"
                />
                <span className="hidden sm:inline capitalize text-neutral-500 dark:text-neutral-400 truncate max-w-[140px]">
                  {segment}
                </span>
              </React.Fragment>
            ))}

            <AiOutlineRight
              size={11}
              className="hidden sm:inline text-neutral-400 dark:text-neutral-600 shrink-0"
            />
            <span className="font-semibold capitalize text-[#37a39a] truncate">
              {breadcrumbs.current}
            </span>
          </nav>
        </div>

        {/* Right: Theme Switcher, Notifications & User Profile */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <ThemeSwitcher />

          {/* Notification Bell + Dropdown Anchor */}
          <div ref={notificationRef} className="relative">
            <button
              type="button"
              onClick={() => setIsNotificationOpen((prev) => !prev)}
              aria-label={`Notifications${
                unreadCount > 0 ? ` (${unreadCount} unread)` : ""
              }`}
              aria-expanded={isNotificationOpen}
              className={`relative p-2 rounded-lg transition-colors cursor-pointer ${
                isNotificationOpen
                  ? "bg-neutral-100 dark:bg-neutral-800 text-[#37a39a]"
                  : "text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              }`}
            >
              <IoMdNotificationsOutline size={22} />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#37a39a] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-neutral-950">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            <NotificationPanel
              isOpen={isNotificationOpen}
              notifications={unreadNotifications}
              onMarkAsRead={handleNotificationStatusChange}
            />
          </div>

          {/* Divider */}
          <div className="hidden sm:block h-6 w-px bg-neutral-200 dark:bg-neutral-800 mx-0.5" />

          {/* Authenticated User Info or Sign-In Trigger */}
          {user ? (
            <Link
              href={`/U/profile/${user.email}`}
              aria-label="Go to admin profile"
              className="flex items-center gap-2.5 py-1 px-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors group"
            >
              <div className="hidden md:flex flex-col text-right leading-tight">
                <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 group-hover:text-[#37a39a] transition-colors">
                  {user.name || "Administrator"}
                </span>
                <span className="text-[11px] font-medium capitalize text-neutral-500 dark:text-neutral-400">
                  {user.role || "System Superuser"}
                </span>
              </div>

              <div className="h-8 w-8 rounded-full overflow-hidden ring-1 ring-neutral-200 dark:ring-neutral-700 group-hover:ring-[#37a39a] bg-teal-50 dark:bg-teal-950/60 text-[#37a39a] flex items-center justify-center text-xs font-bold uppercase transition-all shrink-0">
                {showAvatar ? (
                  <img
                    src={avatarUrl}
                    alt={user.name || "User avatar"}
                    onError={() => setAvatarError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  user.name?.charAt(0) || <HiOutlineUserCircle size={20} />
                )}
              </div>
            </Link>
          ) : (
            <button
              type="button"
              onClick={openAuth}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:border-[#37a39a] hover:text-[#37a39a] transition-colors cursor-pointer"
            >
              <HiOutlineUserCircle size={17} />
              Sign In
            </button>
          )}
        </div>
      </div>

      {open && CurrentModal && (
        <CustomModal
          open={open}
          setOpen={setOpen}
          setRoute={setRoute}
          component={CurrentModal}
          activeItem={undefined}
        />
      )}
    </>
  );
};

export default AdminHeader;