import { apiSlice } from "../api/apiSlice";
import { IQuiz, IQuestion } from "@/app/models/quiz.model";

export const quizApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Mutation to create a question
    createQuestion2: builder.mutation<
      { success: boolean; question: IQuestion },
      Partial<IQuestion>
    >({
      query: (newQuestion) => ({
        url: "/question",
        method: "POST",
        body: newQuestion,
      }),
      invalidatesTags: ["MCQ"],
    }),

    // Mutation to create the final quiz
    createQuiz2: builder.mutation<
      { success: boolean; quiz: IQuiz },
      Partial<IQuiz>
    >({
      query: (newQuiz) => ({
        url: "/quiz",
        method: "POST",
        body: newQuiz,
      }),
      invalidatesTags: ["Paper"],
    }),
  }),
});

export const { useCreateQuestion2Mutation, useCreateQuiz2Mutation } = quizApi;
