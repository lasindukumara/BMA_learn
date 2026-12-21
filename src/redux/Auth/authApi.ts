import toast from "react-hot-toast";
import { apiSlice } from "../features/api/apiSlice";
import { userLoggedIn, userLoggedOut, userRegistration } from "./authSlice";
type RegistrationResponse = {
  message: string;
  activationToken: string;
};
export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    register: builder.mutation({
      query: (data) => ({
        url: "registration",
        method: "POST",
        body: data,
        credentials: "include" as const,
      }),
      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          const result = await queryFulfilled;
          dispatch(
            userRegistration({
              token: result.data.activationToken,
            }),
          );
        } catch (error: any) {
          console.log("Registration error:", error);
        }
      },
    }),
    activation: builder.mutation({
      query: ({ activation_token, activation_code }) => ({
        url: "activate-user",
        method: "POST",
        body: {
          activation_token,
          activation_code,
        },
        credentials: "include" as const,
      }),
    }),
    login: builder.mutation({
      query: ({ email, password }) => ({
        url: "login",
        method: "POST",
        body: { email, password },
        credentials: "include" as const,
      }),
      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          const result = await queryFulfilled;
          dispatch(
            userLoggedIn({
              accessToken: result.data.accessToken,
              user: result.data.user,
            }),
          );
        } catch (error: any) {
          console.log("Login error:", error);
        }
      },
    }),
    SocialAuth: builder.mutation({
      query: ({ email, name, avatar }) => ({
        url: "socialAuth",
        method: "POST",
        body: { name, email, avatar },
        credentials: "include" as const,
      }),
      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          const result = await queryFulfilled;
          dispatch(
            userLoggedIn({
              accessToken: result.data.accessToken,
              user: result.data.user,
            }),
          );
        } catch (error: any) {
          console.log("SocialAuth Login error:", error);
        }
      },
    }),
forgotPassword: builder.mutation<
  { success: boolean; message: string },
  { email: string }
>({
  query: ({ email }) => ({
    url: "forgot-password",
    method: "POST",
    body: { email },
    credentials: "include" as const,
  }),
}),

resetPassword: builder.mutation<
  { success: boolean; message: string },
  { token: string; password: string }
>({
  query: ({ token, password }) => ({
    url: "reset-password",
    method: "POST",
    body: { token, password },
    credentials: "include" as const,
  }),
}),

    logOut: builder.query<any, void>({
      query: () => ({
        url: "logout",
        method: "GET",
        credentials: "include" as const,
      }),
      async onQueryStarted(_, { queryFulfilled, dispatch }) {
        try {
          await queryFulfilled;
          dispatch(userLoggedOut());
        } catch (error: any) {
          console.log("Logout failed:", error);
        }
      },
    }),
    // inside your apiSlice.ts
    logOut2: builder.mutation<any, void>({
      query: () => ({
        url: "logout",
        method: "GET", // Note: If your backend supports it, POST is standard for logout, but GET works if that's how your API is built.
      }),
      async onQueryStarted(_, { queryFulfilled, dispatch }) {
        try {
          await queryFulfilled;
          // Clear your local auth state
          dispatch(userLoggedOut());
        } catch (error: any) {
          console.error("Logout failed:", error);
        }
      },
    }),
  }),
});
export const {
  useRegisterMutation,
  useActivationMutation,
  useLoginMutation,
  useSocialAuthMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useLogOutQuery,
  useLogOut2Mutation,
} = authApi;
