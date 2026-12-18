"use client";

import React, { FC, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  ArrowUpRight,
  BookOpen,
  KeyRound,
  Mail,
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

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0D0F12] text-zinc-900 dark:text-zinc-100">
      {/* Compact Account Header */}
      <section className="bg-[#F4F3EF] dark:bg-[#111318] border-b border-zinc-300 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-mono uppercase tracking-widest text-emerald-800 dark:text-emerald-400">
                {currentUser?.role === "admin"
                  ? "Instructor Account"
                  : "Student Account"}
              </p>
              <div className="mt-1.5 flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight truncate">
                  {currentUser?.name || "Account Profile"}
                </h1>
                {currentUser?.role && (
                  <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] text-zinc-600 dark:text-zinc-400">
                    {currentUser.role}
                  </span>
                )}
              </div>
              {currentUser?.email && (
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-mono text-zinc-600 dark:text-zinc-400 break-all">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span>{currentUser.email}</span>
                </p>
              )}
            </div>

            <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-end">
              {!isLoading && currentUser && (
                <span className="px-2.5 py-1.5 text-[11px] font-mono border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] text-zinc-700 dark:text-zinc-300">
                  {courses.length}{" "}
                  {courses.length === 1 ? "Enrollment" : "Enrollments"}
                </span>
              )}
              <Link
                href="/Courses"
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] text-zinc-900 dark:text-zinc-100 hover:border-zinc-900 dark:hover:border-zinc-200 transition-colors"
              >
                <span>Browse Catalog</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Two-Column Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Sidebar */}
          <aside
            className={`lg:w-[280px] w-full shrink-0 transition-all duration-200 lg:sticky lg:h-fit ${
              scroll ? "lg:top-24" : "lg:top-6"
            }`}
          >
            <div className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C]">
              <div className="bg-[#F4F3EF] dark:bg-[#111318] border-b border-zinc-300 dark:border-zinc-800 px-4 py-2.5">
                <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-800 dark:text-emerald-400">
                  Account Navigation
                </p>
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
          <main className="flex-1 min-w-0 w-full border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C]">
            {/* Section Header Bar */}
            <div className="bg-[#F4F3EF] dark:bg-[#111318] border-b border-zinc-300 dark:border-zinc-800 px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-800 dark:text-emerald-400">
                  {activeMeta.eyebrow}
                </p>
                <div className="mt-1 flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                    {activeMeta.title}
                  </h2>
                  {active === 3 && !isLoading && (
                    <span className="px-2 py-0.5 text-[11px] font-mono border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] text-zinc-600 dark:text-zinc-400">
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

              <span className="hidden sm:flex w-9 h-9 shrink-0 border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] items-center justify-center text-emerald-800 dark:text-emerald-400">
                <ActiveIcon className="w-4 h-4" />
              </span>
            </div>

            {/* Section Body */}
            <div className="p-5 sm:p-6">
              {active === 1 && <ProfileInfo avatar={avatar} user={props} />}

              {active === 2 && <ChangePassword />}

              {active === 3 && (
                <>
                  {isLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                      {Array.from({ length: 3 }).map((_, idx) => (
                        <div
                          key={idx}
                          className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C] animate-pulse"
                        >
                          <div className="aspect-video bg-zinc-200 dark:bg-zinc-800 border-b border-zinc-300 dark:border-zinc-800" />
                          <div className="p-4 space-y-3">
                            <div className="h-3 w-20 bg-zinc-200 dark:bg-zinc-800" />
                            <div className="h-4 w-4/5 bg-zinc-200 dark:bg-zinc-800" />
                            <div className="h-3 w-1/2 bg-zinc-200 dark:bg-zinc-800" />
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
                    <div className="border border-zinc-300 dark:border-zinc-800 bg-[#FAF9F6] dark:bg-[#0D0F12] p-10 text-center max-w-lg mx-auto my-2">
                      <span className="w-11 h-11 mx-auto border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] flex items-center justify-center text-zinc-500 dark:text-zinc-400">
                        <BookOpen className="w-5 h-5" />
                      </span>
                      <p className="mt-3 text-[11px] font-mono uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                        No Enrollments Yet
                      </p>
                      <h3 className="mt-1.5 text-lg font-semibold tracking-tight">
                        No courses yet
                      </h3>
                      <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                        Explore the catalog to enroll in structured modules and
                        start learning here.
                      </p>
                      <Link
                        href="/Courses"
                        className="mt-5 inline-flex items-center gap-1 px-4 py-2 text-xs font-medium bg-emerald-800 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 transition-colors"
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
