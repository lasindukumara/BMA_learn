import React, { FC } from "react";
import Image from "next/image";
import avatarDefault from "../../../../public/avatar.webp";
import { RiLockPasswordLine } from "react-icons/ri";
import { SiCoursera } from "react-icons/si";
import { AiOutlineLogout } from "react-icons/ai";
import { MdOutlineAdminPanelSettings } from "react-icons/md";
import Link from "next/link";

type Props = {
  user: any;
  active: number;
  avatar: string | null;
  setActive: (active: number) => void;
  logoutHandler: any;
  //   logoutHandler?: () => void;
};

// const SideBarProfile = ({ user, active, avatar, setActive, logoutHandler }: Props) => {
const SideBarProfile: FC<Props> = ({
  user,
  active,
  avatar,
  setActive,
  logoutHandler,
}) => {
  return (
    <div className="w-full">
      {/* User Profile Header */}
      <div
        className={`w-full flex items-center gap-3 px-3 sm:px-4 py-4 cursor-pointer transition-colors border-b border-slate-200 dark:border-slate-800 ${
          active === 1
            ? "bg-blue-50 dark:bg-blue-950/30"
            : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
        }`}
        onClick={() => setActive(1)}
      >
        <div className="relative flex-shrink-0">
          <Image
            src={user?.avatar || avatar || avatarDefault}
            alt="User Avatar"
            width={36}
            height={36}
            className="w-9 h-9 cursor-pointer rounded-full object-cover"
          />
          <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white dark:border-slate-900"></div>
        </div>
        <div className="flex-1 min-w-0">
          <h5 className="font-medium text-slate-900 dark:text-white text-sm truncate">
            {user.user?.name || "Guest"}
          </h5>
          <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
            My Account
          </p>
        </div>
      </div>





































      {/* Navigation Items */}
      <div className="py-2">
        {/* Change Password */}
        <div
          className={`w-full flex items-center gap-3 px-3 sm:px-4 py-3 cursor-pointer transition-colors ${
            active === 2
              ? "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400"
              : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50"
          }`}
          onClick={() => setActive(2)}
        >
          <RiLockPasswordLine size={20} className="flex-shrink-0" />
          <h5 className="text-sm font-medium truncate">Change Password</h5>
        </div>

        {/* Admin Dashboard */}
        {user.user?.role === "admin" && (
          <Link
            className={`w-full flex items-center gap-3 px-3 sm:px-4 py-3 cursor-pointer transition-colors ${
              active === 6
                ? "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400"
                : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50"
            }`}
            onClick={() => setActive(6)}
            href="/Admin/Dashboard"
          >
            <MdOutlineAdminPanelSettings size={20} className="flex-shrink-0" />
            <h5 className="text-sm font-medium truncate">Admin Dashboard</h5>
          </Link>
        )}
        {/* Admin Dashboard */}
        {user.user?.role === "admin" && (
          <Link
            className={`w-full flex items-center gap-3 px-3 sm:px-4 py-3 cursor-pointer transition-colors ${
              active === 7
                ? "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400"
                : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50"
            }`}
            onClick={() => setActive(7)}
            href="/superadmin/Dashboard"
          >
            <MdOutlineAdminPanelSettings size={20} className="flex-shrink-0" />
            <h5 className="text-sm font-medium truncate">
              Super Admin Dashboard
            </h5>
          </Link>
        )}

        {/* Enrolled Courses */}
        <div
          className={`w-full flex items-center gap-3 px-3 sm:px-4 py-3 cursor-pointer transition-colors ${
            active === 3
              ? "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400"
              : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50"
          }`}
          onClick={() => setActive(3)}
        >
          <SiCoursera size={20} className="flex-shrink-0" />
          <h5 className="text-sm font-medium truncate">My Courses</h5>
        </div>
      </div>

      {/* Logout */}
      <div className="border-t border-slate-200 dark:border-slate-800">
        <div
          className="w-full flex items-center gap-3 px-3 sm:px-4 py-3 cursor-pointer text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
          onClick={() => logoutHandler()}
        >
          <AiOutlineLogout size={20} className="flex-shrink-0" />
          <h5 className="text-sm font-medium truncate">Logout</h5>
        </div>
      </div>
    </div>
  );
};

export default SideBarProfile;
