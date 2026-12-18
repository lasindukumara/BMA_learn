import { apiSlice } from "../api/apiSlice"; // fixed spacing in import path

export const newsletterApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createNewsletter: builder.mutation({
      query: (data) => ({
        url: "subscribe",
        method: "POST",
        body: data,
        credentials: "include" as const,
      }),
    }),

  }),
});
export const { useCreateNewsletterMutation } = newsletterApi;


