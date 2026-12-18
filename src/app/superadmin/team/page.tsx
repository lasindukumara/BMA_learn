"use client";

import React from "react";
import DashboardHero from "@/app/components/Admin/DashboardHero";
import AdminProtected from "../../../hooks/AdminProtected";
import Heading from "@/app/utils/Heading";
import AdminSidebar from "../../components/Admin/AdminSidebar"; // fixed import path
import AllUsers from "../../components/Admin/Course/AllUsers";

const Page = () => {
  return (
    <>
      {" "}
      <Heading
        title="Elearning - Admin"
        description="ELearning is a platform for students to learn and get help from teachers"
        keywords="Programming,MERN,Redux,Machine Learning"
      />{" "}
      <AllUsers isTeam={true} />
    </>
  );
};

export default Page;
