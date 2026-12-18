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
        className={`sticky top-0 left-0 z-40 w-full h-14 border-b transition-colors duration-200 ${
          scrolled
            ? "bg-[#FAF9F6] dark:bg-[#0D0F12] border-zinc-300 dark:border-zinc-800"
            : "bg-[#FAF9F6] dark:bg-[#14171C] border-zinc-300 dark:border-zinc-800"
        } text-zinc-900 dark:text-zinc-100`}
      >
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Left: Compact Brand Lockup */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              aria-label="BrightMinds Academy Home"
              className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight uppercase text-zinc-900 dark:text-zinc-100 focus-visible:outline-1 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
            >
              <span className="w-7 h-7 border border-zinc-900 dark:border-zinc-200 flex items-center justify-center bg-white dark:bg-[#0D0F12]">
                <BookOpen className="w-3.5 h-3.5" />
              </span>
              <span>BrightMinds</span>
            </Link>
            <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono uppercase tracking-widest border border-zinc-300 dark:border-zinc-700 text-emerald-800 dark:text-emerald-400 bg-[#F4F3EF] dark:bg-[#111318]">
              LMS
            </span>
          </div>

          {/* Center: Compact Navigation */}
          <div className="hidden md:flex items-center">
            <NavItems activeItem={activeItem} isMobile={false} />
          </div>

          {/* Right: Utilities & Account Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <div className="flex items-center justify-center">
              <ThemeSwitcher />
            </div>

            <span
              className="h-4 w-px bg-zinc-300 dark:bg-zinc-800"
              aria-hidden="true"
            />

            {user ? (
              <Link
                href="/profile"
                aria-label="Open student profile"
                className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#111318] hover:border-zinc-900 dark:hover:border-zinc-200 transition-colors focus-visible:outline-1 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
              >
                <Image
                  src={userAvatar}
                  alt={user.name || "Student avatar"}
                  width={24}
                  height={24}
                  className="w-6 h-6 object-cover border border-zinc-300 dark:border-zinc-700"
                />
                <span className="hidden sm:inline text-xs font-medium max-w-[110px] truncate">
                  {user.name || "Portal"}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
              </Link>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="auth/login"
                  className="px-3 py-1.5 text-xs font-medium border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:border-zinc-900 dark:hover:border-zinc-200 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="auth/signup"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors"
                >
                  <span>Enroll</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={openSidebar ? "Close navigation" : "Open navigation"}
              aria-expanded={openSidebar}
              className="md:hidden p-1.5 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:border-zinc-900 dark:hover:border-zinc-200 transition-colors cursor-pointer"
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

      {/* Flat Academic Mobile Drawer */}
      {openSidebar && (
        <div
          id="screen"
          onClick={(e) => {
            if ((e.target as HTMLElement).id === "screen") closeSidebar();
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-menu-title"
          className="fixed inset-0 z-50 bg-zinc-950/40"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[82vw] h-full fixed top-0 right-0 bg-[#FAF9F6] dark:bg-[#14171C] border-l border-zinc-300 dark:border-zinc-800 flex flex-col justify-between"
          >
            <div>
              {/* Drawer Header */}
              <div className="h-14 px-4 border-b border-zinc-300 dark:border-zinc-800 flex items-center justify-between bg-[#F4F3EF] dark:bg-[#111318]">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 border border-zinc-900 dark:border-zinc-200 flex items-center justify-center">
                    <BookOpen className="w-3.5 h-3.5" />
                  </span>
                  <h2
                    id="mobile-menu-title"
                    className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100"
                  >
                    BrightMinds LMS
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeSidebar}
                  aria-label="Close navigation"
                  className="p-1.5 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:border-zinc-900 dark:hover:border-zinc-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Compact Account Block */}
              <div className="p-4 border-b border-zinc-300 dark:border-zinc-800">
                {user ? (
                  <Link
                    href="/profile"
                    onClick={closeSidebar}
                    className="flex items-center justify-between p-2.5 border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#111318] hover:border-zinc-900 dark:hover:border-zinc-200 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Image
                        src={userAvatar}
                        alt={user.name || "Student avatar"}
                        width={32}
                        height={32}
                        className="w-8 h-8 object-cover border border-zinc-300 dark:border-zinc-700 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate text-zinc-900 dark:text-zinc-100">
                          {user.name || "Student Account"}
                        </p>
                        <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 truncate">
                          View Portal
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-500 shrink-0" />
                  </Link>
                ) : (
                  <div className="space-y-2">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" />
                      Student Access
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href="/login"
                        onClick={closeSidebar}
                        className="py-2 px-3 text-center text-xs font-medium border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#111318] text-zinc-900 dark:text-zinc-100"
                      >
                        Sign In
                      </Link>
                      <Link
                        href="/signup"
                        onClick={closeSidebar}
                        className="py-2 px-3 text-center text-xs font-medium bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                      >
                        Enroll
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
            <div className="p-4 border-t border-zinc-300 dark:border-zinc-800 bg-[#F4F3EF] dark:bg-[#111318] flex items-center justify-between text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
              <span>© {new Date().getFullYear()} BrightMinds</span>
              <span className="text-emerald-800 dark:text-emerald-400">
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