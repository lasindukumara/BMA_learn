"use client";
import UsersAnalytics from "@/app/components/Admin/Analytics/UsersAnalytics";
import Heading from "@/app/utils/Heading";
import React from "react";

const Page = () => {
  return (
    <>
      <Heading
        title="Elearning - Admin"
        description="ELearning is a platform for students to learn and get help from teachers"
        keywords="Programming, MERN, Redux, Machine Learning"
      />{" "}
      <UsersAnalytics />
    </>
  );
};

export default Page;
