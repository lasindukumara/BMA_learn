"use client";
import Heading from "../../utils/Heading";
import PaymentSlipManager from "@/app/components/Admin/Order/PaymentSlipManager";

const Page = () => {
  return (
    <div>
      <Heading
        title="Elearning - Admin"
        description="ELearning is a platform for students to learn and get help from teachers"
        keywords="Programming, MERN, Redux, Machine Learning"
      />
      <PaymentSlipManager />
    </div>
  );
};

export default Page;
