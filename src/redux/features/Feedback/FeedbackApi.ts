import { apiSlice } from "../api/apiSlice";

export const FeedbackApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    sendFeedback: builder.mutation<void, { type: string; message: string }>({
      query: (feedbackData) => ({
        url: "user/feedback",
        method: "POST",
        body: feedbackData,
      }),
    }),
  }),
});
export const {useSendFeedbackMutation} = FeedbackApi;
