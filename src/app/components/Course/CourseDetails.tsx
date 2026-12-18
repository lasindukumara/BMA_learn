import { styles } from "@/app/styles/style";
import CoursePlayer from "@/app/utils/CoursePlayer";
import Ratings from "@/app/utils/Ratings";
import Link from "next/link";
import { useEffect, useState } from "react";
import { IoCheckmarkDoneOutline, IoCloseOutline } from "react-icons/io5";
import { format } from "timeago.js";
import CourseContentList from "../Course/CourseContentList";
import { Elements } from "@stripe/react-stripe-js";
import CheckOutForm from "../Payment/CheckOutForm";
import { useLoadUserQuery } from "@/redux/features/api/apiSlice";
import {
  formatCoursePrice,
  getCoursePricing,
} from "@/app/utils/coursePricing";
type Props = {
  data: any;
  clientSecret: string;
  stripePromise: any;
  setRoute: any;
  setOpen: any;
};
const CourseDetails = ({
  data,
  clientSecret,
  stripePromise,
  setOpen: openAuthModal,
  setRoute,
}: Props) => {
  //chack agein

  const { data: userData } = useLoadUserQuery(undefined, {});
  // const user = userData?.user;
  // const { user } = useSelector((state: any) => state.auth);

  const [user, setUser] = useState<any>("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (userData?.user) {
      setUser(userData.user);
    }
  }, [userData]);
  data = data.course;
  const pricing = getCoursePricing(data);
  const discountPercentage =
    pricing.estimatedPrice && pricing.amount
      ? ((pricing.estimatedPrice - pricing.amount) / pricing.estimatedPrice) * 100
      : 0;
  const totalCount: number = 0; // Total count of videos from previous sections
  const discountPercentagePrice = discountPercentage.toFixed(0);

  const isPurchased = user?.courses?.some((item: any) => {
    const enrolledCourseId =
      typeof item === "string" ? item : item.courseId || item._id;
    const expiresAt = typeof item === "string" ? undefined : item.accessExpiresAt;
    return (
      enrolledCourseId === data._id &&
      (!expiresAt || new Date(expiresAt).getTime() > Date.now())
    );
  });

  const handleOrder = (e: any) => {
    if (user) {
      setOpen(true);
    } else {
      setRoute("Login");
      openAuthModal(true);
    }
  };

  return (
    <div className="text-black dark:text-white">
      <div className="w-[90%] 800px:w-[90%] m-auto py-5">
        <div className="w-full flex flex-col-reverse md800:flex-row">
          <div className="w-full md800:w-[65%] md800:pr-5">
            <h1 className="text-[25px] font-Poppins font-[600]">
              {data?.name}
            </h1>
            <div className="flex items-center justify-between pt-3">
              <div className="flex items-center gap-2">
                <Ratings rating={data?.ratings} />
                <h5 className="text-black dark:text-white">
                  {data?.reviews?.length ?? 0} Reviews
                </h5>
              </div>
              <h5 className="Otext-black dark:text-white">
                {data?.purchased ?? 0} Students
              </h5>
            </div>
            <h1 className="text-[25px] font-Poppins font-[600] text-black dark:text-white pt-4">
              What you will learn from this course?
            </h1>

            <div>
              {data?.benefits?.map((item: any, index: number) => (
                <div className="w-full flex items-center py-2" key={index}>
                  <div className="w-[15px] mr-2">
                    <IoCheckmarkDoneOutline
                      size={20}
                      className="text-black dark:text-white"
                    />
                  </div>
                  <p className="pl-2 text-black dark:text-white">
                    {item.title}
                  </p>
                </div>
              ))}
              <br />
              <br />
            </div>
            <h1 className="text-[25px] font-Poppins font-[600] text-black dark:text-white pt-4">
              What are the prerequisites for starting this course?
            </h1>

            <div>
              {data?.prerequisites?.map((item: any, index: number) => (
                <div className="w-full flex items-center py-2" key={index}>
                  <div className="w-[15px] mr-2">
                    <IoCheckmarkDoneOutline
                      size={20}
                      className="text-black dark:text-white"
                    />
                  </div>
                  <p className="pl-2 text-black dark:text-white">
                    {item.title}
                  </p>
                </div>
              ))}
              <br />
              <br />
              <div className="text-black dark:text-white">
                <h1 className="text-[25px] font-Poppins font-[600] pt-4">
                  Course Overview
                </h1>
                <CourseContentList data={data?.courseData} isDemo={true} />
                {/* CourseContentList */}
                <div className="w-full text-black dark:text-white">
                  <h1 className="text-[25px] font-Poppins font-[600] pt-4">
                    Course Details
                  </h1>

                  <p className="text-[18px] mt-[20px] whitespace-pre-line w-full overflow-hidden">
                    {data?.description}
                  </p>
                </div>

                <br />
                <br />

                <div className="w-full text-black dark:text-white">
                  <div className="flex items-center">
                    <Ratings rating={data?.ratings} />

                    <div className="mb-2 md:mb-0" />

                    <h5 className="text-[25px] font-Poppins font-semibold ml-3">
                      {Number.isInteger(data?.ratings)
                        ? data?.ratings.toFixed(1)
                        : data?.ratings?.toFixed(2)}{" "}
                      Course Rating · {data?.reviews?.length ?? 0} Reviews
                    </h5>
                  </div>
                </div>

                {data?.reviews &&
                  [...data.reviews]
                    .reverse()
                    .map((item: any, index: number) => (
                      <div className="w-full pb-4" key={index}>
                        <div className="flex items-start">
                          {/* Avatar */}
                          <div className="w-[50px] h-[50px]">
                            <div className="w-[50px] h-[50px] bg-slate-600 rounded-full flex items-center justify-center cursor-pointer">
                              <h1 className="uppercase text-[18px] text-white">
                                {(item?.user?.name || "User").slice(0, 2)}
                              </h1>
                            </div>
                          </div>

                          {/* Review Content */}
                          <div className="pl-2 w-full">
                            {/* Desktop View */}
                            <div className="hidden md:block">
                              <div className="flex items-center">
                                <h5 className="text-[18px] pr-2 text-black dark:text-white">
                                  {item?.user?.name || "User"}
                                </h5>
                                <Ratings rating={item?.rating} />
                              </div>
                              <small className="text-[#000000d1] dark:text-[#ffffff83]">
                                {item?.createdAt
                                  ? format(item.createdAt)
                                  : "Just now"}
                              </small>
                            </div>

                            {/* Mobile View */}
                            <div className="flex md:hidden items-center">
                              <h5 className="text-[18px] pr-2 text-black dark:text-white">
                                {item?.user?.name || "User"}
                              </h5>
                              <Ratings rating={item?.rating} />
                            </div>

                            {/* Comment */}
                            <p className="mt-2 text-black dark:text-white">
                              {item.comment}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
              </div>
              <br />
              <br />
            </div>
          </div>
          <div className="reltive md800:sticky top-[100px] left-0 z-50 w-full">
            <CoursePlayer videoUrl={data?.demoUrl} title={data?.title} />
            <div className="flex items-center text-black dark:text-white">
              <h1 className="pt-5 text-[25px] font-Poppins font-semibold">
                {pricing.amount === 0
                  ? "Free"
                  : `${formatCoursePrice(pricing.amount, pricing.currency)}${pricing.monthlyPlan ? " / month" : ""}`}
              </h1>

              <h5 className="pl-3 text-[20px] mt-2 line-through opacity-80">
                {pricing.estimatedPrice !== undefined &&
                  formatCoursePrice(pricing.estimatedPrice, pricing.currency)}
              </h5>

              <h4 className="pl-5 pt-4 text-[22px] font-Poppins font-medium">
                {discountPercentagePrice}% Off
              </h4>
            </div>
            <div className="flex items-center">
              {isPurchased ? (
                <Link
                  className={`${styles.button} !w-[180px] my-3 font-Poppins cursor-pointer !bg-[crimson] text-white text-center py-2 rounded`}
                  href={`/course-access/${data?._id}`}
                >
                  Enter to Course
                </Link>
              ) : (
                <div
                  className={`${styles.button} !w-[180px] my-3 font-Poppins cursor-pointer !bg-[crimson] text-white text-center py-2 rounded`}
                  onClick={handleOrder}
                >
                  {pricing.monthlyPlan
                    ? "Pay for one month"
                    : `Buy Now ${formatCoursePrice(pricing.amount, pricing.currency)}`}
                </div>
              )}
            </div>
            <br />

            <div className="text-black dark:text-white">
              <p className="pb-1">
                •{" "}
                {pricing.monthlyPlan
                  ? "One month of access per payment; pay again each month to keep access"
                  : "Full lifetime access"}
              </p>
              <p className="pb-1">• Certificate of completion</p>
              <p className="pb-3 md:pb-1">• Premium Support</p>
              <p className="pb-1">• Source code included</p>
            </div>
          </div>
        </div>
      </div>
      {open && (
        <div className="w-full h-screen bg-[#00000036] fixed top-0 left-0 z-50 flex items-center justify-center">
          {clientSecret ? (
            <p className="text-black dark:text-white"></p>
          ) : (
            <p className="text-black dark:text-white">
              Loading  ...
            </p>
          )}
          <div className="w-full">
            {stripePromise && clientSecret && (
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <CheckOutForm setOpen={setOpen} data={data} user={user} />
              </Elements>
            )}
          </div>
          {/* Add your modal content here */}
        </div>
      )}
    </div>
  );
};

export default CourseDetails;
