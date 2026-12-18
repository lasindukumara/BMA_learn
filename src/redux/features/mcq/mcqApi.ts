import { apiSlice } from "../api/apiSlice";

export const mcqApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // ==================== PUBLIC/READ ROUTES ====================
    getMCQ: builder.query({
      query: (id: string) => ({
        url: `mcq/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, id) => [{ type: "MCQ", id }],
    }),

    getPaper: builder.query({
      query: (id: string) => ({
        url: `paper/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, id) => [{ type: "Paper", id }],
    }),

    // ==================== ADMIN MUTATIONS (optional) ====================
    createMCQ: builder.mutation({
      query: (body: any) => ({
        url: `mcq`,
        method: "POST",
        body,
        credentials: "include" as const,
      }),
      invalidatesTags: ["MCQ"],
    }),

    updateMCQ: builder.mutation({
      query: ({ id, ...body }: { id: string; [k: string]: any }) => ({
        url: `mcq/${id}`,
        method: "PUT",
        body,
        credentials: "include" as const,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "MCQ", id }],
    }),

    deleteMCQ: builder.mutation({
      query: (id: string) => ({
        url: `mcq/${id}`,
        method: "DELETE",
        credentials: "include" as const,
      }),
      invalidatesTags: (result, error, id) => [{ type: "MCQ", id }],
    }),

    // Paper management (optional admin)
    createPaper: builder.mutation({
      query: (body: any) => ({
        url: `paper`,
        method: "POST",
        body,
        credentials: "include" as const,
      }),
      invalidatesTags: ["Paper"],
    }),

    updatePaper: builder.mutation({
      query: ({ id, ...body }: { id: string; [k: string]: any }) => ({
        url: `paper/${id}`,
        method: "PUT",
        body,
        credentials: "include" as const,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "Paper", id }],
    }),

    deletePaper: builder.mutation({
      query: (id: string) => ({
        url: `paper/${id}`,
        method: "DELETE",
        credentials: "include" as const,
      }),
      invalidatesTags: (result, error, id) => [{ type: "Paper", id }],
    }),
  }),
});

export const {
  useGetMCQQuery,
  useLazyGetMCQQuery,
  useGetPaperQuery,
  useLazyGetPaperQuery,
  useCreateMCQMutation,
  useUpdateMCQMutation,
  useDeleteMCQMutation,
  useCreatePaperMutation,
  useUpdatePaperMutation,
  useDeletePaperMutation,
} = mcqApi;
