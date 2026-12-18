import { apiSlice } from "../api/apiSlice";

export const ordersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAllOrders: builder.query({
      query: (type) => ({
        url: "getAllOrders",
        method: "POST",
        credentials: "include" as const,
      }),
    }),

    getStripePublishableKey: builder.query({
      query: () => ({
        url: "payment/stripepublishablekey",
        method: "GET",
        credentials: "include" as const,
      }),
    }),

    createPaymentIntent: builder.mutation({
      query: ({ amount, courseId }) => ({
        url: "payment",
        method: "POST",
        body: { amount, courseId },
        credentials: "include" as const,
      }),
    }),

    createOrder: builder.mutation({
      query: ({ courseId, payment_info }) => ({
        url: "create-order",
        method: "POST",
        body: {
          courseId,
          payment_info,
        },
        credentials: "include" as const,
      }),
    }),
    // Inside your ordersApi.ts or a new paymentSlipsApi.ts
    uploadPaymentSlip: builder.mutation({
      query: (body) => ({
        url: "payment-slip/upload", // Adjust path according to your prefix structure
        method: "POST",
        body,
        credentials: "include" as const,
      }),
    }),
    // 1. Get all slips (Admin)
    getAllPaymentSlips: builder.query<{ success: boolean; slips: any[] }, string>({
      query: (status) => ({
        url: `admin/payment-slips${status ? `?status=${status}` : ""}`,
        method: "GET",
      }),
      providesTags: ["Orders", "User"], // Invalidates cache arrays smoothly
    }),

    // 2. Verify / Approve Slip (Admin)
    verifyPaymentSlip: builder.mutation<{ success: boolean; message: string; slip: any }, string>({
      query: (id) => ({
        url: `admin/payment-slip/verify/${id}`,
        method: "PUT",
      }),
      invalidatesTags: ["Orders", "User"],
    }),

    // 3. Reject Slip & Revoke Access (Admin)
    rejectPaymentSlip: builder.mutation<{ success: boolean; message: string; slip: any }, { id: string; reason: string }>({
      query: ({ id, reason }) => ({
        url: `admin/payment-slip/reject/${id}`,
        method: "PUT",
        body: { reason },
      }),
      invalidatesTags: ["Orders", "User"],
    }),

    // 4. Delete Slip Log (Admin or User)
    deletePaymentSlip: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/payment-slips/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Orders", "User"],
    }),
  }),
});

export const {
  useGetAllOrdersQuery,
  useCreatePaymentIntentMutation,
  useGetStripePublishableKeyQuery,
  useCreateOrderMutation,
  useUploadPaymentSlipMutation,
   useGetAllPaymentSlipsQuery,
  useVerifyPaymentSlipMutation,
  useRejectPaymentSlipMutation,
  useDeletePaymentSlipMutation,
} = ordersApi;









