import { useGetCourseContentQuery } from "@/redux/features/courses/coursesApi";
import React, { useState } from "react";
import Loader from "../Loader/Loader";
import Heading from "@/app/utils/Heading";
import CourseContentMedia from "./CourseContentMedia";
import Header from "../Header";
import CourseContentList from "./CourseContentList";
type Props = {
  id: string;
  user: any;
};

const CourseContent = ({ id, user }: Props) => {
  const {
    data: contentData,
    isLoading,
    refetch,
  } = useGetCourseContentQuery(id, { refetchOnMountOrArgChange: true });
  const data = contentData?.content || [];

  const [activeVideo, setActiveVideo] = useState(0);
  const [open, setOpen] = useState(false);
  const [route, setRoute] = useState("Login");
  return isLoading ? (
    <Loader />
  ) : (
    <>
      <Header
        activeItem={1}
        open={open}
        setOpen={setOpen}
        route={route}
        setRoute={setRoute}
      />
      <div className="w-full">
        <Heading
          title={data[activeVideo]?.title || "Untitled"}
          description="anything"
          keywords={data[activeVideo]?.tags || []}
        />
        <div className="flex flex-col md800:flex-row gap-4 w-full">
          <CourseContentMedia
            data={data}
            // setData={setData}
            id={id}
            activeVideo={activeVideo}
            setActiveVideo={setActiveVideo}
            user={user}
            refetch={refetch}
          />
          <div className="hidden md800:block px-4 w-full max-w-[450px]">
            <CourseContentList
              setActiveVideo={setActiveVideo}
              data={data}
              activeVideo={activeVideo}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default CourseContent;
