import { userLoggedIn } from "@/redux/Auth/authSlice";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import toast from "react-hot-toast";

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_SERVER_URL,
    credentials: "include",
  }),
  tagTypes: ["ShopItems", "Cart", "Addresses", "Orders", "User", "MCQ", "Paper"],

  endpoints: (builder) => ({
    refreshToken: builder.query({
      query: (data) => ({
        url: "refresh",
        method: "GET",
        credentials: "include" as const,
      }),
    }),
    LoadUser: builder.query({
      query: (data) => ({
        url: "me",
        method: "GET",
        credentials: "include" as const,
      }),
      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          const result = await queryFulfilled;
          dispatch(
            userLoggedIn({
              user: result.data.user,
            })
          );
        } catch (error: any) {
          const message =
            error?.data?.message || error?.message || "Session expired. Please log in again.";
          toast.error(String(message));
        }
      },
    }),
  }),
});
export const { useRefreshTokenQuery, useLoadUserQuery } = apiSlice;
