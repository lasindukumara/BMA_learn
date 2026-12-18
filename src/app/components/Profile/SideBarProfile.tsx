"use client";

import React, { FC } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  KeyRound,
  LogOut,
  Shield,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import avatarDefault from "../../../../public/avatar.webp";

type Props = {
  user: any;
  active: number;
  avatar: string | null;
  setActive: (active: number) => void;
  logoutHandler?: () => void;
};

interface NavItem {
  id: number;
  index: string;
  label: string;
  Icon: LucideIcon;
}

const ACCOUNT_ITEMS: NavItem[] = [
  {
    id: 2,
    index: "02",
    label: "Change Password",
    Icon: KeyRound,
  },
  {
    id: 3,
    index: "03",
    label: "My Courses",
    Icon: BookOpen,
  },
];

const ADMIN_LINKS = [
  {
    id: 6,
    label: "Admin Dashboard",
    href: "/Admin/Dashboard",
    Icon: ShieldCheck,
  },
  {
    id: 7,
    label: "Super Admin Dashboard",
    href: "/superadmin/Dashboard",
    Icon: Shield,
  },
];

const SideBarProfile: FC<Props> = ({
  user,
  active,
  avatar,
  setActive,
  logoutHandler,
}) => {
  // Supports both wrapped `{ user: { ... } }` (from Profile.tsx) and flat user objects
  const currentUser = user?.user ?? user;
  const avatarSrc =
    (typeof currentUser?.avatar === "string"
      ? currentUser.avatar
      : currentUser?.avatar?.url) ||
    avatar ||
    avatarDefault;

  const isAdmin = currentUser?.role === "admin";
  const isProfileActive = active === 1;

  return (
    <nav
      aria-label="Account navigation"
      className="w-full bg-white dark:bg-[#14171C] text-zinc-900 dark:text-zinc-100"
    >
      {/* Profile Identity Trigger (Section 01) */}
      <button
        type="button"
        aria-current={isProfileActive ? "true" : undefined}
        onClick={() => setActive(1)}
        className={`w-full flex items-center gap-3 px-4 py-3.5 text-left relative transition-colors border-b border-zinc-300 dark:border-zinc-800 cursor-pointer group ${
          isProfileActive
            ? "bg-emerald-50/75 dark:bg-emerald-950/30"
            : "bg-white dark:bg-[#14171C] hover:bg-[#FAF9F6] dark:hover:bg-[#1A1E24]"
        }`}
      >
        {isProfileActive && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-800 dark:bg-emerald-400"
          />
        )}

        <div className="relative shrink-0">
          <Image
            src={avatarSrc}
            alt={
              currentUser?.name
                ? `${currentUser.name} avatar`
                : "User avatar"
            }
            width={40}
            height={40}
            className="w-10 h-10 object-cover border border-zinc-300 dark:border-zinc-700 bg-[#F4F3EF] dark:bg-[#111318]"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-600 dark:bg-emerald-400 border-2 border-white dark:border-[#14171C]"
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-emerald-800 dark:text-emerald-400">
               My Account
            </span>
            {isProfileActive && (
              <span className="text-[9px] font-mono uppercase tracking-wider text-emerald-800 dark:text-emerald-400 shrink-0">
                Active
              </span>
            )}
          </div>
          <p
            className={`mt-0.5 text-sm truncate ${
              isProfileActive
                ? "font-semibold text-emerald-950 dark:text-emerald-100"
                : "font-medium text-zinc-900 dark:text-zinc-100"
            }`}
          >
            {currentUser?.name || "Guest"}
          </p>
        </div>
      </button>

      {/* Primary Account Tabs */}
      <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
        {ACCOUNT_ITEMS.map(({ id, index, label, Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              aria-current={isActive ? "true" : undefined}
              onClick={() => setActive(id)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-left relative transition-colors cursor-pointer group ${
                isActive
                  ? "bg-emerald-50/75 dark:bg-emerald-950/30"
                  : "hover:bg-[#FAF9F6] dark:hover:bg-[#1A1E24]"
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-800 dark:bg-emerald-400"
                />
              )}

              <Icon
                className={`w-4 h-4 shrink-0 transition-colors ${
                  isActive
                    ? "text-emerald-800 dark:text-emerald-400"
                    : "text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-900 dark:group-hover:text-zinc-200"
                }`}
              />

              <span
                className={`flex-1 min-w-0 text-sm truncate ${
                  isActive
                    ? "font-semibold text-emerald-950 dark:text-emerald-100"
                    : "font-medium text-zinc-700 dark:text-zinc-300 group-hover:text-zinc-950 dark:group-hover:text-white"
                }`}
              >
                {/* <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500 mr-2">
                  {index}
                </span> */}
                {label}
              </span>

              {isActive && (
                <span className="text-[9px] font-mono uppercase tracking-wider text-emerald-800 dark:text-emerald-400 shrink-0">
                  Active
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Administration Section */}
      {isAdmin && (
        <div className="border-t border-zinc-300 dark:border-zinc-800">
          <div className="bg-[#F4F3EF] dark:bg-[#111318] border-b border-zinc-200 dark:border-zinc-800 px-4 py-2">
            <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              Administration
            </p>
          </div>
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {ADMIN_LINKS.map(({ id, label, href, Icon }) => {
              const isActive = active === id;
              return (
                <Link
                  key={id}
                  href={href}
                  onClick={() => setActive(id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`w-full flex items-center gap-3 px-4 py-3 relative transition-colors group ${
                    isActive
                      ? "bg-emerald-50/75 dark:bg-emerald-950/30"
                      : "hover:bg-[#FAF9F6] dark:hover:bg-[#1A1E24]"
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-800 dark:bg-emerald-400"
                    />
                  )}

                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive
                        ? "text-emerald-800 dark:text-emerald-400"
                        : "text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-900 dark:group-hover:text-zinc-200"
                    }`}
                  />

                  <span
                    className={`flex-1 min-w-0 text-sm truncate ${
                      isActive
                        ? "font-semibold text-emerald-950 dark:text-emerald-100"
                        : "font-medium text-zinc-700 dark:text-zinc-300 group-hover:text-zinc-950 dark:group-hover:text-white"
                    }`}
                  >
                    {label}
                  </span>

                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 transition-colors" />
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Logout Action */}
      <div className="border-t border-zinc-300 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => logoutHandler?.()}
          className="w-full flex items-center gap-3 px-4 py-3 text-left text-red-700 dark:text-red-400 hover:bg-red-50/80 dark:hover:bg-red-950/30 transition-colors cursor-pointer group"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span className="text-sm font-medium truncate">Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default SideBarProfile;
