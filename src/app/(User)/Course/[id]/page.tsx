"use client";
import React, { use, useEffect } from "react";
import CourseContent from "../../../components/Course/CourseContent";
import { redirect } from "next/navigation";
import { useLoadUserQuery } from "@/redux/features/api/apiSlice";
import Loader from "@/app/components/Loader/Loader";

type Props = {
  params: any;
};

const Page = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params);
  // const Page = ({ params }: Props) => {
  //   const id = params.id;

  const { isLoading, error, data } = useLoadUserQuery(undefined);

  useEffect(() => {
    if (data) {
      const isPurchased = data.user.courses.find(
        (item: any) =>
          (typeof item === "string" ? item : item.courseId || item._id) === id &&
          (!item.accessExpiresAt ||
            new Date(item.accessExpiresAt).getTime() > Date.now())
      );
      if (!isPurchased) {
        redirect("/");
      }
    }

    if (error) {
      redirect("/");
    }
  }, [data, error, id]);

  return isLoading ? (
    <Loader />
  ) : (
    <div>
      <CourseContent id={id} user={data.user} />
    </div>
  );
};

export default Page;
