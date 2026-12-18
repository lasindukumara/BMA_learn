"use client";
import React from "react";
import Heading from "../../../../app/utils/Heading";
import CreateCourse from "../../../components/Admin/Course/CreateCourse";

function page() {
  return (
    <div>
      <Heading
        title="Elearning - Admin"
        description="ELearning is a platform for students to learn and get help from teachers"
        keywords="Programming, MERN, Redux, Machine Learning"
      /> <CreateCourse />

  
    </div>
  );
}

export default page;
