"use client";

import React, { FC, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSelector } from "react-redux";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import {
  Menu,
  X,
  BookOpen,
  ArrowUpRight,
  User,
  ChevronRight,
} from "lucide-react";
import NavItems from "../utils/NavItems";
import { ThemeSwitcher } from "../utils/ThemeSwitcher";
import CustomModal from "../utils/CustomModal";
import Login from "../components/Auth/Login";
import Signup from "../components/Auth/Signup";
import Verification from "../components/Auth/Verification";
import FeedbackModal from "./FeedbackModal";
import {
  useLogOutQuery,
  useSocialAuthMutation,
} from "../../redux/Auth/authApi";
import avatar from "../../../public/avatar.webp";

type Props = {
  open?: boolean;
  setOpen?: (open: boolean) => void;
  activeItem?: number;
  isMobile?: boolean;
  route?: string;
  setRoute?: (route: string) => void;
};

const MODAL_ROUTES = {
  LOGIN: "Login",
  SIGNUP: "Sign-Up",
  VERIFICATION: "Verification",
} as const;

const Header: FC<Props> = ({
  activeItem = 0,
  setOpen,
  open = false,
  setRoute,
  route = MODAL_ROUTES.LOGIN,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [openSidebar, setOpenSidebar] = useState(false);
  const [logout, setLogout] = useState(false);

  const { user } = useSelector((state: any) => state.auth);
  const { data: session } = useSession();
  const [socialAuth, { isSuccess, error }] = useSocialAuthMutation();

  useLogOutQuery(undefined, {
    skip: !logout,
  });

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrolled(window.scrollY > 24);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!user && session) {
      socialAuth({
        email: session.user?.email,
        name: session.user?.name,
        avatar: session.user?.image,
      });
    }

    if (isSuccess) {
      toast.success("Signed in successfully.");
    }

    if (session === null && !user) {
      setLogout(true);
    }
  }, [session, user, socialAuth, isSuccess]);

  useEffect(() => {
    if (error) {
      toast.error("Authentication failed. Please try again.");
    }
  }, [error]);

  const closeSidebar = useCallback(() => setOpenSidebar(false), []);
  const toggleSidebar = useCallback(() => setOpenSidebar((prev) => !prev), []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenSidebar(false);
        setOpen?.(false);
      }
    };

    if (openSidebar || open) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
      return () => {
        document.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "unset";
      };
    }
  }, [openSidebar, open, setOpen]);

  const userAvatar = user?.avatar?.url || avatar;

  const modalComponents = {
    [MODAL_ROUTES.LOGIN]: Login,
    [MODAL_ROUTES.SIGNUP]: Signup,
    [MODAL_ROUTES.VERIFICATION]: Verification,
  };

  const CurrentModalComponent =
    modalComponents[route as keyof typeof modalComponents];

  return (
    <div className="w-full">
      <FeedbackModal />

      <header
        role="banner"
        className={`sticky top-0 left-0 z-40 w-full h-16 border-b transition-all duration-200 ${
          scrolled
            ? "bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xl border-zinc-200 dark:border-zinc-800 shadow-sm shadow-zinc-900/5 dark:shadow-black/30"
            : "bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-zinc-200/70 dark:border-zinc-800/70"
        } text-zinc-900 dark:text-zinc-100`}
      >
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Left: Brand Lockup */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/"
              aria-label="BrightMinds Academy Home"
              className="group inline-flex items-center gap-2.5 rounded-lg py-1 pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950"
            >
              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 dark:from-emerald-500 dark:to-teal-600 text-white flex items-center justify-center shadow-sm shadow-emerald-600/20 transition-transform duration-200 group-hover:scale-105">
                <BookOpen className="w-4 h-4" />
              </span>
              <span className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                BrightMinds
              </span>
            </Link>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/20">
              LMS
            </span>
          </div>

          {/* Center: Grouped Navigation Pill */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center px-2.5 py-1 rounded-full bg-zinc-100/75 dark:bg-zinc-900/75 ring-1 ring-inset ring-zinc-200/70 dark:ring-zinc-800/80"
          >
            <NavItems activeItem={activeItem} isMobile={false} />
          </nav>

          {/* Right: Utilities & Account Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="flex items-center justify-center rounded-lg p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors">
              <ThemeSwitcher />
            </div>

            <span
              className="h-5 w-px bg-zinc-200 dark:bg-zinc-800"
              aria-hidden="true"
            />

            {user ? (
              <Link
                href="/profile"
                aria-label="Open student profile"
                className="group inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800/80 shadow-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950"
              >
                <span className="relative shrink-0">
                  <Image
                    src={userAvatar}
                    alt={user.name || "Student avatar"}
                    width={26}
                    height={26}
                    className="w-6.5 h-6.5 rounded-full object-cover ring-2 ring-emerald-500/20"
                  />
                  <span
                    className="absolute bottom-0 right-0 block w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-zinc-900"
                    aria-hidden="true"
                  />
                </span>
                <span className="hidden sm:inline text-xs font-semibold text-zinc-800 dark:text-zinc-200 max-w-[116px] truncate">
                  {user.name || "Portal"}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-zinc-700 dark:group-hover:text-zinc-300" />
              </Link>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="auth/login"
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950"
                >
                  Sign In
                </Link>
                <Link
                  href="auth/signup"
                  className="group inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 shadow-sm hover:shadow transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950"
                >
                  <span>Enroll</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            )}

            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={openSidebar ? "Close navigation" : "Open navigation"}
              aria-expanded={openSidebar}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950"
            >
              {openSidebar ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Responsive Mobile Slide-Over Drawer */}
      {openSidebar && (
        <div
          id="screen"
          onClick={(e) => {
            if ((e.target as HTMLElement).id === "screen") closeSidebar();
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-menu-title"
          className="fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-sm transition-opacity"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-80 max-w-[85vw] h-full fixed top-0 right-0 bg-white dark:bg-zinc-950 border-l border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col"
          >
            {/* Drawer Header */}
            <div className="h-16 px-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-600 to-teal-700 dark:from-emerald-500 dark:to-teal-600 text-white flex items-center justify-center shadow-xs">
                  <BookOpen className="w-3.5 h-3.5" />
                </span>
                <h2
                  id="mobile-menu-title"
                  className="text-sm font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
                >
                  BrightMinds LMS
                </h2>
              </div>
              <button
                type="button"
                onClick={closeSidebar}
                aria-label="Close navigation"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto">
              {/* Account Card */}
              <div className="p-4 border-b border-zinc-200/80 dark:border-zinc-800/80">
                {user ? (
                  <Link
                    href="/profile"
                    onClick={closeSidebar}
                    className="group flex items-center justify-between p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/60 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-100/80 dark:hover:bg-zinc-900 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Image
                        src={userAvatar}
                        alt={user.name || "Student avatar"}
                        width={38}
                        height={38}
                        className="w-9.5 h-9.5 rounded-full object-cover ring-2 ring-emerald-500/20 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate text-zinc-900 dark:text-zinc-100">
                          {user.name || "Student Account"}
                        </p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                          View Student Portal
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </Link>
                ) : (
                  <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/50 p-3.5 space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      Student Access
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <Link
                        href="/login"
                        onClick={closeSidebar}
                        className="py-2.5 px-3 rounded-lg text-center text-xs font-semibold border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      >
                        Sign In
                      </Link>
                      <Link
                        href="/signup"
                        onClick={closeSidebar}
                        className="inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-lg text-center text-xs font-semibold bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      >
                        <span>Enroll</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Navigation Links */}
              <nav className="p-4" aria-label="Mobile Navigation">
                <NavItems activeItem={activeItem} isMobile={true} />
              </nav>
            </div>

            {/* Drawer Footer */}
            <div className="px-5 py-3.5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 shrink-0">
              <span>© {new Date().getFullYear()} BrightMinds</span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                v2.0
              </span>
            </div>
          </aside>
        </div>
      )}

      {/* Optional Legacy Modal Support */}
      {open && setOpen && setRoute && CurrentModalComponent && (
        <CustomModal
          open={open}
          setOpen={setOpen}
          setRoute={setRoute}
          activeItem={activeItem}
          component={CurrentModalComponent}
        />
      )}
    </div>
  );
};

export default Header;
