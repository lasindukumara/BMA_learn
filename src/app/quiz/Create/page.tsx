"use client";
import AdminProtected from "@/hooks/AdminProtected";
import { QuizBuilder } from "../../components/QuizBuilder";

const Page = () => {
  return (
    <div>
      <AdminProtected>
        <QuizBuilder />{" "}
      </AdminProtected>
    </div>
  );
};

export default Page;
