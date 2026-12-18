"use client";

import React, { FC, useState } from "react";
import { useSelector } from "react-redux";
import Protected from "../../../hooks/useProtected";
import Heading from "../../utils/Heading";
import Header from "../../components/Header";
import Profile from "../../components/Profile/Profile";

interface AuthUser {
  name?: string;
  email?: string;
  role?: string;
  avatar?: string | { url?: string };
  courses?: Array<string | { _id?: string; courseId?: string }>;
}

interface RootState {
  auth?: {
    user?: AuthUser | null;
  };
}

const Page: FC = () => {
  const [open, setOpen] = useState(false);
  const [route, setRoute] = useState("Login");
  const activeItem = 0;

  const user = useSelector((state: RootState) => state?.auth?.user ?? null);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-[#0D0F12] text-zinc-900 dark:text-zinc-100">

      <Heading
        title={user?.name ? `${user.name} | Profile` : "Profile"}
        description="Manage your account details, security settings, and enrolled courses."
        keywords="Profile, Account, Courses, Learning"
      />
      <Header
        open={open}
        setOpen={setOpen}
        activeItem={activeItem}
        setRoute={setRoute}
        route={route}
      />
      <div className="flex-1 w-full">
        <Profile user={user} />
      </div>
    </div>
  );
};

export default Page;
