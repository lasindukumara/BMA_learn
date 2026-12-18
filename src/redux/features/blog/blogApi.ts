import { apiSlice } from "../api/apiSlice";

export const blogApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createBlog: builder.mutation({
      query: (data) => ({
        url: "create-blog",
        method: "POST",
        body: data,
        credentials: "include" as const,
      }),
    }),
    editBlog: builder.mutation({
      query: ({ id, data }) => ({
        url: `edit-blog/${id}`,
        method: "PUT",
        body: data,
        credentials: "include" as const,
      }),
    }),
    getAllBlog: builder.query({
      query: () => ({
        url: "get-blogs",
        method: "GET",
        credentials: "include" as const,
      }),
    }),

    getBlog: builder.query({
      query: (id: string) => ({
        url: `get-blog/${id}`,
        method: "GET",
        credentials: "include" as const,
      }),
    }),
    likBlog: builder.mutation({
      query: ({ id, data }) => ({
        url: `like-blog/${id}`,
        method: "PUT",
        body: data,
        credentials: "include" as const,
      }),
    }),
    addComment: builder.mutation({
      query: ({ id, data }) => ({
        url: `add-comment/${id}`,
        method: "POST",
        body: data,
        credentials: "include" as const,
      }),
    }),

    addReply: builder.mutation({
  query: ({ blogId, commentId, data }) => ({
    url: `add-reply/${blogId}/${commentId}`,
    method: "POST",
    body: data,
    credentials: "include" as const,
  }),
}),
  }),
});
export const {
  useCreateBlogMutation,
  useEditBlogMutation,
  useGetAllBlogQuery,
  useGetBlogQuery,
  useLikBlogMutation,
  useAddCommentMutation,
  useAddReplyMutation,
} = blogApi;
