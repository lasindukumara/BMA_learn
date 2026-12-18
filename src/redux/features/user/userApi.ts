import { apiSlice } from "../..../../api/apiSlice";

export const userApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    updateAvatar: builder.mutation<any, string>({
      query: (avatar) => ({
        url: "update-user-avatar",
        method: "PUT",
        body: { avatar },
        credentials: "include" as const,
      }),
    }),

    editProfile: builder.mutation({
      query: ({ name, email }) => ({
        url: "update-user-info",
        method: "PUT",
        body: {
          name,
        },
        credentials: "include" as const,
      }),
    }),

    updatePassword: builder.mutation({
      query: ({ oldPassword, newPassword }) => ({
        url: "update-user-password",
        method: "PUT",
        body: { oldPassword, newPassword },
        credentials: "include" as const,
      }),
    }),

    getAllUsers: builder.query({
      query: () => ({
        url: "getAllUsers",
        method: "GET",
        credentials: "include" as const,
      }),
    }),

    UpdateUserRole: builder.mutation({
      query: ({ id, role }) => ({
        url: "updateUserRole",
        method: "PUT",
        body: {
          id,
          role,
        },
        credentials: "include" as const,
      }),
    }),

    DeleteUser: builder.mutation({
      query: (id) => ({
        url: `deleteUser/${id}`,
        method: "DELETE",
        body: {
          name,
        },
        credentials: "include" as const,
      }),
    }),

    
  }),
});

export const {
  useUpdateAvatarMutation,
  useEditProfileMutation,
  useUpdatePasswordMutation,
  useGetAllUsersQuery,
  useUpdateUserRoleMutation,
  useDeleteUserMutation,
} = userApi;
