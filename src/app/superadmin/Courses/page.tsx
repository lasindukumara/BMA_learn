"use client";
import Heading from "@/app/utils/Heading";
import AllCourses from "../../components/Admin/Course/AllCourses";
const Page = () => {
  return (
    <>
      <Heading
        title="Elearning - Admin"
        description="ELearning is a platform for students to learn and get help from teachers"
        keywords="Programming,MERN,Redux,Machine Learning"
      />

      <AllCourses />
    </>
  );
};

export default Page;
