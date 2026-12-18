"use client";
import { useLoadUserQuery } from "@/redux/features/api/apiSlice";
import Loader from "@/app/components/Loader/Loader";

import Header from "../../components/Header";

const Page = () => {

  const { isLoading, error, data } = useLoadUserQuery(undefined);

  return isLoading ? (
    <Loader />
  ) : (
    <div>
      <Header activeItem={1} />
      fgd
    </div>
  );
};

export default Page;
