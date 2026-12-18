"use client";
import React from "react";
import DashboardHero from "../../components/Admin/DashboardHero";
import AdminProtected from "../../../hooks/AdminProtected";
import Heading from "@/app/utils/Heading";
import AdminSidebar from "../../components/Admin/AdminSidebar";
import EditHero from "../../components/Admin/Customization/EditHero";

const page = () => {
  return (
    <>
      <Heading
        title="Elearning - Admin"
        description="ELearning is a platform for students to learn and get help from teachers"
        keywords="Programming, MERN, Redux, Machine Learning"
      />

      <EditHero />
    </>
  );
};

export default page;
