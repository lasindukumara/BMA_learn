"use client";

import Heading from "@/app/utils/Heading";
import Editfaq from "@/app/components/Admin/Customization/EditFAQ";

const Page = () => {
  return (
    <>
      <Heading
        title="Elearning - Admin"
        description="ELearning is a platform for students to learn and get help from teachers"
        keywords="Programming,MERN,Redux,Machine Learning"
      />

      <Editfaq />
    </>
  );
};

export default Page;
