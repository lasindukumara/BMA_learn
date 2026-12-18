import { apiSlice } from "../api/apiSlice";

export const shopApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        // ==================== ADMIN ROUTES ====================
        addItem: builder.mutation({
            query: (body) => ({
                url: "add-item",
                method: "POST",
                body,
                credentials: "include" as const,
            }),
            invalidatesTags: ["ShopItems"],
        }),
        updateItem: builder.mutation({
            query: ({ id, ...body }) => ({
                url: `update-item/${id}`,
                method: "PUT",
                body,
                credentials: "include" as const,
            }),
            invalidatesTags: ["ShopItems"],
        }),
        deleteItem: builder.mutation({
            query: (id) => ({
                url: `delete-item/${id}`,
                method: "DELETE",
                credentials: "include" as const,
            }),
            invalidatesTags: ["ShopItems"],
        }),
        getAllShopOrders: builder.query({
            query: () => ({
                url: "get-all-orders",
                method: "GET",
                credentials: "include" as const,
            }),
            providesTags: ["Orders"],
        }),
        updateOrderStatus: builder.mutation({
            query: ({ orderId, status }) => ({
                url: `order/${orderId}/status`,
                method: "PUT",
                body: { status },
                credentials: "include" as const,
            }),
            invalidatesTags: ["Orders"],
        }),
        getOrderStatistics: builder.query({
            query: () => ({
                url: "order-statistics",
                method: "GET",
                credentials: "include" as const,
            }),
        }),

        // ==================== USER & GUEST ROUTES ====================
        getAllItems: builder.query({
            query: () => ({
                url: "get-all-items",
                method: "GET",
            }),
            providesTags: ["ShopItems"],
        }),
        getItemById: builder.query({
            query: (id) => ({
                url: `get-item/${id}`,
                method: "GET",
            }),
        }),

        // ==================== USER ROUTES ====================
        // Cart Management
        addToCart: builder.mutation({
            query: (body) => ({
                url: "add-to-cart",
                method: "POST",
                body,
                credentials: "include" as const,
            }),
            invalidatesTags: ["Cart"],
        }),
        getCart: builder.query({
            query: () => ({
                url: "get-cart",
                method: "GET",
                credentials: "include" as const,
            }),
            providesTags: ["Cart"],
        }),
        updateCartItem: builder.mutation({
            query: (body) => ({
                url: "update-cart-item",
                method: "PUT",
                body,
                credentials: "include" as const,
            }),
            invalidatesTags: ["Cart"],
        }),
        removeFromCart: builder.mutation({
            query: (itemId) => ({
                url: `remove-from-cart/${itemId}`,
                method: "DELETE",
                credentials: "include" as const,
            }),
            invalidatesTags: ["Cart"],
        }),
        validateCart: builder.query({
            query: () => ({
                url: "validate-cart",
                method: "GET",
                credentials: "include" as const,
            }),
        }),
        clearCart: builder.mutation({
            query: () => ({
                url: "clear-cart",
                method: "DELETE",
                credentials: "include" as const,
            }),
            invalidatesTags: ["Cart"],
        }),

        // Order Management
        placeOrder: builder.mutation({
            query: (body) => ({
                url: "place-order",
                method: "POST",
                body,
                credentials: "include" as const,
            }),
            invalidatesTags: ["Cart", "Orders"],
        }),
        getUserOrders: builder.query({
            query: () => ({
                url: "my-orders",
                method: "GET",
                credentials: "include" as const,
            }),
            providesTags: ["Orders"],
        }),
        getOrderById: builder.query({
            query: (orderId) => ({
                url: `order/${orderId}`,
                method: "GET",
                credentials: "include" as const,
            }),
        }),
        processPayment: builder.mutation({
            query: ({ orderId, ...body }) => ({
                url: `order/${orderId}/payment`,
                method: "POST",
                body,
                credentials: "include" as const,
            }),
            invalidatesTags: ["Orders"],
        }),
        cancelOrder: builder.mutation({
            query: ({ orderId, reason, additionalNotes }) => {
                const body: { reason: string; additionalNotes?: string } = { reason };
                if (additionalNotes && additionalNotes.trim()) {
                    body.additionalNotes = additionalNotes.trim();
                }
                return {
                    url: `order/${orderId}/cancel`,
                    method: "PUT",
                    body,
                    credentials: "include" as const,
                };
            },
            invalidatesTags: ["Orders"],
        }),

        // Address Management
        addAddress: builder.mutation({
            query: (body) => ({
                url: "add-address",
                method: "POST",
                body,
                credentials: "include" as const,
            }),
            invalidatesTags: ["Addresses"],
        }),
        getAddresses: builder.query({
            query: () => ({
                url: "get-addresses",
                method: "GET",
                credentials: "include" as const,
            }),
            providesTags: ["Addresses"],
        }),
        updateAddress: builder.mutation({
            query: ({ addressId, ...body }) => ({
                url: `update-address/${addressId}`,
                method: "PUT",
                body,
                credentials: "include" as const,
            }),
            invalidatesTags: ["Addresses"],
        }),
        deleteAddress: builder.mutation({
            query: (addressId) => ({
                url: `delete-address/${addressId}`,
                method: "DELETE",
                credentials: "include" as const,
            }),
            invalidatesTags: ["Addresses"],
        }),
    }),
});

export const {
    // Admin
    useAddItemMutation,
    useUpdateItemMutation,
    useDeleteItemMutation,
    useGetAllShopOrdersQuery,
    useUpdateOrderStatusMutation,
    useGetOrderStatisticsQuery,
    // Items
    useGetAllItemsQuery,
    useGetItemByIdQuery,
    // Cart
    useAddToCartMutation,
    useGetCartQuery,
    useUpdateCartItemMutation,
    useRemoveFromCartMutation,
    useValidateCartQuery,
    useClearCartMutation,
    // Orders
    usePlaceOrderMutation,
    useGetUserOrdersQuery,
    useGetOrderByIdQuery,
    useProcessPaymentMutation,
    useCancelOrderMutation,
    // Addresses
    useAddAddressMutation,
    useGetAddressesQuery,
    useUpdateAddressMutation,
    useDeleteAddressMutation,
} = shopApi;
