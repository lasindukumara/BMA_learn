import React, { FC } from "react";
import CoursePlayer from "../../../utils/CoursePlayer";
import { styles } from "../../../../app/styles/style";
import Ratings from "@/app/utils/Ratings";
import { IoCheckmarkDoneOutline } from "react-icons/io5";
import {
  formatCoursePrice,
  getCoursePricing,
} from "@/app/utils/coursePricing";

type Props = {
  active: number;
  setActive: (active: number) => void;
  courseData: any;
  handleCourseCreate: any;
  isEdit: boolean;
};

const CoursePreview: FC<Props> = ({
  courseData,
  handleCourseCreate,
  setActive,
  active,
  isEdit,
}) => {
  const pricing = getCoursePricing(courseData ?? {});
  const discountPercentage =
    pricing.estimatedPrice && pricing.estimatedPrice > pricing.amount
      ? ((pricing.estimatedPrice - pricing.amount) / pricing.estimatedPrice) *
        100
      : 0;

  const discountPercentengePrice = discountPercentage.toFixed(0);

  const prevButton = () => {
    setActive(active - 1);
  };

  const createCourse = () => {
    handleCourseCreate();
  };
  return (
    <div className="w-[90%] m-auto py-5 mb-5">
      <div className="w-full relative">
        <div className="w-full mt-10">
          <CoursePlayer
            videoUrl={courseData?.demoUrl}
            title={courseData?.title}
          />
        </div>

        <div className="flex items-center">
          <h1 className="pt-5 text-[25px]">
            {pricing.amount === 0
              ? "Free"
              : `${formatCoursePrice(pricing.amount, pricing.currency)}${pricing.monthlyPlan ? " / month" : ""}`}
          </h1>
          <h5 className="pl-3 text-[20px] mt-2 line-through opacity-80">
            {pricing.estimatedPrice !== undefined &&
              formatCoursePrice(pricing.estimatedPrice, pricing.currency)}
          </h5>
          <h4 className="pl-5 pt-4 text-[22px]">{discountPercentengePrice}% Off</h4>
        </div>
      </div>

      <div className="flex items-center">
        <div
          className={`${styles.button} w-[18px] my-3 font-Poppins bg-[crimson] cursor-not-allowed text-white text-center py-2 rounded`}
        >
          {pricing.monthlyPlan
            ? `Pay ${formatCoursePrice(pricing.amount, pricing.currency)} for one month`
            : `Buy Now ${formatCoursePrice(pricing.amount, pricing.currency)}`}
        </div>
      </div>
      <div className="flex items-center">
        <input
          type="text"
          name="discountCode"
          id="discountCode"
          placeholder="Discount code ..."
          className={`${styles.input} w-[60%] ml-3 mt-0`}
        />
        <div
          className={`${styles.button} w-[120px] my-3 ml-4 font-Poppins cursor-pointer text-center py-2 rounded bg-blue-600 text-white`}
        >
          Apply
        </div>
      </div>
      <p className="pb-1">. Source code included</p>
      <p className="pb-1">
        .{" "}
        {pricing.monthlyPlan
          ? "One month of access per payment"
          : "Full lifetime access"}
      </p>
      <p className="pb-1">. Certificate of completion</p>
      <p className="pb-3 800px:pb-1">. Premium Support</p>

      <div className="w-full">
        <div className="w-full 800px:pr-5">
          <h1 className="text-[25px] font-Poppins font-[600]">
            {courseData?.name}
          </h1>

          <div className="flex items-center justify-between pt-3">
            <div className="flex items-center">
              <Ratings rating={0} />
              <h5 className="ml-2">0 Reviews</h5>
            </div>
            <h5>0 Students</h5>
          </div>

          <br />

          <h1 className="text-[25px] font-Poppins font-[600]">
            What you will learn from this course?
          </h1>
        </div>
        {courseData?.benefits?.map((item: any, index: number) => (
          <div className="w-full flex 800px:items-center py-2" key={index}>
            <div className="w-[15px] mr-1">
              <IoCheckmarkDoneOutline size={20} />
            </div>
            <p className="pl-2">{item.title}</p>
          </div>
        ))}
      </div>
      <br />
      <br />
      <h1 className="text-[25px] font-Poppins font-[600]">
        What are the prerequisites for starting this course?
      </h1>
      {courseData?.prerequisites?.map((item: any, index: number) => (
        <div className="w-full flex 800px:items-center py-2" key={index}>
          <div className="w-[15px] mr-1">
            <IoCheckmarkDoneOutline size={20} />
          </div>
          <p className="pl-2">{item.title}</p>
        </div>
      ))}
      <br />
      <br />
      {/* Course Description */}
      <div className="w-full">
        <h1 className="text-[25px] font-Poppins font-[600]">Course Details</h1>
        <p className="text-[18px] mt-[20px] whitespace-pre-line w-full overflow-hidden ">
          {courseData?.description}
        </p>
      </div>

      <div className="w-full flex items-center justify-between mt-8">
        <div
          className="w-full 800px:w-[180px] flex items-center justify-center h-[40px] bg-[#37a39a] text-center text-[#fff] rounded cursor-pointer font-Poppins"
          onClick={() => prevButton()}
        >
          Prev
        </div>

        <div
          className="w-full 800px:w-[180px] flex items-center justify-center h-[40px] bg-[#37a39a] text-center text-[#fff] rounded cursor-pointer font-Poppins ml-4"
          onClick={() => createCourse()}
        >
          {isEdit ? "Update" : "Create"}
        </div>
      </div>
    </div>
  );
};
export default CoursePreview;
