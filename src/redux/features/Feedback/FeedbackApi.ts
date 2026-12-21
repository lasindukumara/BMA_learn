import { apiSlice } from "../api/apiSlice";

export type FeedbackType = "bug" | "suggestion" | "feedback";
export type FeedbackStatus = "pending" | "reviewed" | "resolved";

export interface IFeedbackUser {
  _id: string;
  name: string;
  email: string;
  avatar?: {
    public_id: string;
    url: string;
  };
}

export interface IFeedback {
  _id: string;
  user?: IFeedbackUser | string;
  type: FeedbackType;
  message: string;
  status: FeedbackStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFeedbackRequest {
  type: FeedbackType;
  message: string;
}

export interface CreateFeedbackResponse {
  success: boolean;
  message: string;
  feedback: IFeedback;
}

export interface GetFeedbacksParams {
  type?: FeedbackType;
  status?: FeedbackStatus;
}

export interface GetFeedbacksResponse {
  success: boolean;
  count: number;
  feedbacks: IFeedback[];
}

export interface UpdateFeedbackStatusRequest {
  id: string;
  status: FeedbackStatus;
}

export interface UpdateFeedbackStatusResponse {
  success: boolean;
  message: string;
  feedback: IFeedback;
}

export interface DeleteFeedbackResponse {
  success: boolean;
  message: string;
}

export const FeedbackApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    sendFeedback: builder.mutation<CreateFeedbackResponse, CreateFeedbackRequest>({
      query: (feedbackData) => ({
        url: "feedback/create-feedback",
        method: "POST",
        body: feedbackData,
        credentials: "include" as const,
      }),
    }),

    getAllFeedbacks: builder.query<GetFeedbacksResponse, GetFeedbacksParams | void>({
      query: (params) => ({
        url: "feedback/get-feedbacks",
        method: "GET",
        params: params || undefined,
        credentials: "include" as const,
      }),
    }),

    updateFeedbackStatus: builder.mutation<
      UpdateFeedbackStatusResponse,
      UpdateFeedbackStatusRequest
    >({
      query: ({ id, status }) => ({
        url: `feedback/update-feedback/${id}`,
        method: "PUT",
        body: { status },
        credentials: "include" as const,
      }),
    }),

    deleteFeedback: builder.mutation<DeleteFeedbackResponse, string>({
      query: (id) => ({
        url: `feedback/delete-feedback/${id}`,
        method: "DELETE",
        credentials: "include" as const,
      }),
    }),
  }),
});

export const {
  useSendFeedbackMutation,
  useGetAllFeedbacksQuery,
  useUpdateFeedbackStatusMutation,
  useDeleteFeedbackMutation,
} = FeedbackApi;
