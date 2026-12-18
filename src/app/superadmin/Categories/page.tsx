"use client";
import React from "react";
import DashboardHero from "../../components/Admin/DashboardHero";
import AdminProtected from "../../../hooks/AdminProtected";
import Heading from "@/app/utils/Heading";
import AdminSidebar from "../../components/Admin/AdminSidebar";

import EditCategories from "../../components/Admin/Customization/EditCategories";

const page = () => {
  return (
    <div>
      <Heading
        title="Elearning - Admin"
        description="ELearning is a platform for students to learn and get help from teachers"
        keywords="Programming, MERN, Redux, Machine Learning"
      />
      <EditCategories />
    </div>
  );
};

export default page;
