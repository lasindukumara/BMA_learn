"use client";
import React from "react";
import Heading from "../../utils/Heading";
import AdminSidebar from "../../components/Admin/AdminSidebar";
import AdminProtected from "../../../hooks/AdminProtected";
import DashboardHero from "../../components/Admin/DashboardHero";

function page() {
  return (
    <div>
      <Heading
        title="Admin Dashboard"
        description="Admin Dashboard"
        keywords="Admin Dashboard"
      />{" "}
      <DashboardHero isDashboard={true} />
    </div>
  );
}

export default page;
