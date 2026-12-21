"use client";

import React, { FC, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  ArrowUpRight,
  BookOpen,
  GraduationCap,
  KeyRound,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
  type LucideIcon,
} from "lucide-react";
import SideBarProfile from "./SideBarProfile";
import ProfileInfo from "./ProfileInfo";
import ChangePassword from "./ChangePassword";
import CourseCard from "../Course/CourseCard";
import { useLogOutQuery } from "../../../redux/Auth/authApi";
import { useGetUsersAllCoursesQuery } from "@/redux/features/courses/coursesApi";

interface CourseItem {
  _id: string;
  [key: string]: any;
}

type EnrolledCourseEntry =
  | string
  | {
      _id?: string;
      courseId?: string;
    };

type Props = {
  user: any;
};

interface TabMeta {
  eyebrow: string;
  title: string;
  description: string;
  Icon: LucideIcon;
}

const TAB_META: Record<number, TabMeta> = {
  1: {
    eyebrow: "Account",
    title: "Profile Information",
    description: "Manage your personal details and account avatar.",
    Icon: User,
  },
  2: {
    eyebrow: "Security",
    title: "Change Password",
    description: "Update your password to keep your account secure.",
    Icon: KeyRound,
  },
  3: {
    eyebrow: "Library",
    title: "My Courses",
    description: "Access your enrolled coursework and lecture modules.",
    Icon: BookOpen,
  },
};

const Profile: FC<Props> = (props) => {
  // Keeps `props` shaped as `{ user }` so SideBarProfile and ProfileInfo stay compatible
  const currentUser = props?.user;
  const avatar = currentUser?.avatar?.url;

  const [scroll, setScroll] = useState(false);
  const [active, setActive] = useState(1);
  const [logout, setLogout] = useState(false);

  const { data, isLoading } = useGetUsersAllCoursesQuery(undefined, {
    skip: !currentUser,
  });

  useLogOutQuery(undefined, {
    skip: !logout,
  });

  // Match MyCoursesPage logic: handles string IDs, { courseId }, and { _id } entries
  const courses: CourseItem[] = useMemo(() => {
    if (!data || !currentUser) return [];

    const allCourses: CourseItem[] = Array.isArray(data)
      ? data
      : data.courses || [];

    const rawEntries: EnrolledCourseEntry[] = Array.isArray(currentUser.courses)
      ? currentUser.courses
      : [];

    const enrolledIds = new Set(
      rawEntries
        .map((userCourse) =>
          typeof userCourse === "string"
            ? userCourse
            : userCourse?.courseId || userCourse?._id
        )
        .filter((id): id is string => Boolean(id))
        .map((id) => String(id))
    );

    if (enrolledIds.size === 0) return [];
    return allCourses.filter((course) => enrolledIds.has(String(course._id)));
  }, [data, currentUser]);

  useEffect(() => {
    const handleScroll = () => {
      setScroll(window.scrollY > 85);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const logOutHandler = async () => {
    setLogout(true);
    await signOut();
  };

  const activeMeta = TAB_META[active] ?? TAB_META[1];
  const ActiveIcon = activeMeta.Icon;

  const courseCountLabel =
    courses.length > 0
      ? `${courses.length} enrolled ${courses.length === 1 ? "course" : "courses"}`
      : "No courses enrolled yet";

  const userInitials = useMemo(() => {
    const name = currentUser?.name?.trim();
    if (!name) return "U";
    const parts = name.split(/\s+/);
    return parts.length > 1
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : name.slice(0, 2).toUpperCase();
  }, [currentUser?.name]);

  const isAdmin = currentUser?.role === "admin";

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0D0F12] text-zinc-900 dark:text-zinc-100 transition-colors">
      {/* Account Hero Header */}
      <section className="bg-[#F4F3EF] dark:bg-[#111318] border-b border-zinc-300 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            {/* Identity Block */}
            <div className="flex items-center gap-4 min-w-0">
              <div className="relative shrink-0">
                {avatar ? (
                  <img
                    src={avatar}
                    alt={currentUser?.name || "User avatar"}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] shadow-sm"
                  />
                ) : (
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] text-emerald-800 dark:text-emerald-400 flex items-center justify-center text-lg font-semibold tracking-tight shadow-sm">
                    {userInitials}
                  </div>
                )}
                <span
                  title={isAdmin ? "Instructor Account" : "Student Account"}
                  className="absolute -bottom-1 -right-1 w-6 h-6 rounded-md border border-zinc-300 dark:border-zinc-700 bg-[#FAF9F6] dark:bg-[#0D0F12] flex items-center justify-center text-emerald-800 dark:text-emerald-400 shadow-sm"
                >
                  {isAdmin ? (
                    <ShieldCheck className="w-3.5 h-3.5" />
                  ) : (
                    <GraduationCap className="w-3.5 h-3.5" />
                  )}
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-[11px] font-mono uppercase tracking-widest text-emerald-800 dark:text-emerald-400">
                    {isAdmin ? "Instructor Account" : "Student Account"}
                  </p>
                  {currentUser?.role && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-mono uppercase tracking-wider border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] text-zinc-600 dark:text-zinc-400">
                      {currentUser.role}
                    </span>
                  )}
                </div>

                <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 truncate">
                  {currentUser?.name || "Account Profile"}
                </h1>

                {currentUser?.email && (
                  <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-mono text-zinc-600 dark:text-zinc-400 break-all">
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span>{currentUser.email}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Compact Action & Metrics Toolbar */}
            <div className="flex items-center flex-wrap gap-2.5 shrink-0 self-start md:self-center">
              {!isLoading && currentUser && (
                <button
                  type="button"
                  onClick={() => setActive(3)}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-[11px] font-mono border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] text-zinc-700 dark:text-zinc-300 hover:border-zinc-500 dark:hover:border-zinc-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 dark:focus-visible:ring-emerald-400"
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-800 dark:text-emerald-400" />
                  <span>
                    {courses.length}{" "}
                    {courses.length === 1 ? "Enrollment" : "Enrollments"}
                  </span>
                </button>
              )}

              <Link
                href="/Courses"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-emerald-800 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 dark:focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F3EF] dark:focus-visible:ring-offset-[#111318]"
              >
                <span>Browse Catalog</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Two-Column Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Sidebar Navigation */}
          <aside
            aria-label="Account navigation"
            className={`lg:w-[280px] w-full shrink-0 transition-all duration-200 lg:sticky lg:h-fit ${
              scroll ? "lg:top-24" : "lg:top-6"
            }`}
          >
            <div className="rounded-xl border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C] shadow-sm overflow-hidden">
              <div className="bg-[#F4F3EF] dark:bg-[#111318] border-b border-zinc-300 dark:border-zinc-800 px-4 py-3 flex items-center justify-between">
                <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-800 dark:text-emerald-400">
                  Account Navigation
                </p>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-800 dark:bg-emerald-400" />
              </div>
              <SideBarProfile
                user={props}
                active={active}
                avatar={avatar}
                setActive={setActive}
                logoutHandler={logOutHandler}
              />
            </div>
          </aside>

          {/* Active Section Panel */}
          <main className="flex-1 min-w-0 w-full rounded-xl border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C] shadow-sm overflow-hidden">
            {/* Section Header Bar */}
            <div className="bg-[#F4F3EF] dark:bg-[#111318] border-b border-zinc-300 dark:border-zinc-800 px-5 sm:px-6 py-4 flex items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <span className="mt-0.5 flex w-9 h-9 shrink-0 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] items-center justify-center text-emerald-800 dark:text-emerald-400">
                  <ActiveIcon className="w-4 h-4" />
                </span>

                <div className="min-w-0">
                  <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-800 dark:text-emerald-400">
                    {activeMeta.eyebrow}
                  </p>
                  <div className="mt-0.5 flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                      {activeMeta.title}
                    </h2>
                    {active === 3 && !isLoading && (
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-mono border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] text-zinc-600 dark:text-zinc-400">
                        {courses.length}{" "}
                        {courses.length === 1 ? "Course" : "Courses"}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                    {active === 3
                      ? isLoading
                        ? "Loading your enrolled courses..."
                        : courseCountLabel
                      : activeMeta.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Section Body */}
            <div className="p-5 sm:p-6" aria-live="polite">
              {active === 1 && <ProfileInfo avatar={avatar} user={props} />}

              {active === 2 && <ChangePassword />}

              {active === 3 && (
                <>
                  {isLoading ? (
                    <div
                      aria-label="Loading enrolled courses"
                      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
                    >
                      {Array.from({ length: 3 }).map((_, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-zinc-300 dark:border-zinc-800 bg-[#FAF9F6] dark:bg-[#0D0F12] overflow-hidden animate-pulse"
                        >
                          <div className="aspect-video bg-zinc-200 dark:bg-zinc-800 border-b border-zinc-300 dark:border-zinc-800" />
                          <div className="p-4 space-y-3">
                            <div className="h-3 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
                            <div className="h-4 w-4/5 rounded bg-zinc-200 dark:bg-zinc-800" />
                            <div className="h-3 w-1/2 rounded bg-zinc-200 dark:bg-zinc-800" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : courses.length > 0 ? (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                      {courses.map((item, index) => (
                        <CourseCard
                          item={item as any}
                          key={item._id || index}
                          isProfile={true}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-[#FAF9F6] dark:bg-[#0D0F12] px-6 py-10 text-center max-w-lg mx-auto my-2">
                      <span className="w-11 h-11 mx-auto rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] flex items-center justify-center text-emerald-800 dark:text-emerald-400">
                        <BookOpen className="w-5 h-5" />
                      </span>
                      <p className="mt-3.5 inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-800 dark:text-emerald-400" />
                        <span>No Enrollments Yet</span>
                      </p>
                      <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                        No courses yet
                      </h3>
                      <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        Explore the catalog to enroll in structured modules and
                        start learning here.
                      </p>
                      <Link
                        href="/Courses"
                        className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-emerald-800 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 dark:focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] dark:focus-visible:ring-offset-[#0D0F12]"
                      >
                        <span>Browse Courses</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  )}
                </>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default Profile;
