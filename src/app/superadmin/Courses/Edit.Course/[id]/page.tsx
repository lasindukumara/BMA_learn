"use client";
import React, { use } from "react";
import AdminSidebar from "../../..../../../../components/Admin/AdminSidebar";
import Heading from "../../../../../app/utils/Heading";
import EditCourse from "../../../../components/Admin/Course/EditCourse";
import DashboardHeader from "../../../../components/Admin/DashboardHeaders";
const Page = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params);
  return (
    <div>
      <Heading
        title="Elearning - Admin"
        description="ELearning is a platform for students to learn and get help from teachers"
        keywords="Programming, MERN, Redux, Machine Learning"
      />   <EditCourse id={id} />
   
    </div>
  );
}
export default Page;
