import React, { FC, useState, useEffect } from "react";
import SideBarProfile from "./SideBarProfile";
import { useLogOutQuery } from "../../../redux/Auth/authApi";
import { signOut } from "next-auth/react";
import { redirect } from "next/navigation";
import ProfileInfo from "./ProfileInfo";
import ChangePassword from "./ChangePassword";
import CourseCard from "../Course/CourseCard";
import { useGetUsersAllCoursesQuery } from "@/redux/features/courses/coursesApi";
import { SiCoursera } from "react-icons/si";

type Props = {
  user: any;
};

const Profile: FC<Props> = (user) => {
  const [scroll, setScroll] = useState(false);
  const [avatar, setAvatar] = useState(user?.user?.avatar?.url);
  const [active, setActive] = useState(1);
  const [courses, setCourses] = useState([]);
  const [logout, setLogout] = useState(false);

  const { data, isLoading } = useGetUsersAllCoursesQuery(undefined, {});

  const {} = useLogOutQuery(undefined, {
    skip: !logout ? true : false,
  });
  useEffect(() => {
    if (data) {
      const filteredCourses = user.user.courses
        .map((userCourse: any) => {
          const courseId =
            typeof userCourse === "string"
              ? userCourse
              : userCourse.courseId || userCourse._id;
          return data.courses.find((course: any) => course._id === courseId);
        }
        )
        .filter((course: any) => course !== undefined);

      setCourses(filteredCourses);
    }
  }, [data, user]);

  const logOutHandler = async () => {
    signOut();
    await setLogout(true);
  };

  if (typeof window !== "undefined") {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 85) {
        setScroll(true);
      } else {
        setScroll(false);
      }
    });
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-4 sm:py-8 px-3 sm:px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
          {/* Sidebar */}
          <div
            className={`lg:w-[280px] w-full transition-all duration-200 ${
              scroll ? "lg:top-[100px]" : "lg:top-[30px]"
            } lg:sticky lg:h-fit`}
          >
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <SideBarProfile
                user={user}
                active={active}
                avatar={avatar}
                setActive={setActive}
                logoutHandler={logOutHandler}
              />
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {active === 1 && (
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-4">
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white">
                    Profile Information
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Manage your account details
                  </p>
                </div>
                <div className="p-4 sm:p-6">
                  <ProfileInfo avatar={avatar} user={user} />
                </div>
              </div>
            )}

            {active === 2 && (
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-4">
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white">
                    Change Password
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Update your password to keep your account secure
                  </p>
                </div>
                <div className="p-4 sm:p-6">
                  <ChangePassword />
                </div>
              </div>
            )}

            {active === 3 && (
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-4">
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white">
                    My Courses
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {courses && courses.length > 0
                      ? `${courses.length} enrolled course${courses.length > 1 ? "s" : ""}`
                      : "No courses enrolled yet"}
                  </p>
                </div>
                
                <div className="p-4 sm:p-6">
                  {courses && courses.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 xl:grid-cols-3">
                      {courses.map((item: any, index: number) => (
                        <CourseCard item={item} key={index} isProfile={true} />
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 px-4">
                      <div className="w-16 h-16 mb-4 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                        <SiCoursera className="text-3xl text-slate-400 dark:text-slate-600" />
                      </div>
                      <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
                        No courses yet
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 text-center max-w-sm mb-6">
                        Start learning by enrolling in a course
                      </p>
                      <a
                        href="/Courses"
                        className="inline-flex items-center px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        Browse Courses
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
