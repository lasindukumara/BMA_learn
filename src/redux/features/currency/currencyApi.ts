import { apiSlice } from "../api/apiSlice";

export interface CurrencyRatesResponse {
  success: boolean;
  base_code: string;
  time_last_update_unix: number;
  time_next_update_unix: number;
  rates: Record<string, number>;
}

const STORAGE_KEY = "currency_rates_cache";

const getLocalRates = (): CurrencyRatesResponse | null => {
  if (typeof window === "undefined") return null;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed: CurrencyRatesResponse = JSON.parse(raw);
    const nowUnix = Math.floor(Date.now() / 1000);

    // Valid if current time is before the API's next scheduled update
    if (parsed?.rates && nowUnix < parsed.time_next_update_unix) {
      return parsed;
    }

    localStorage.removeItem(STORAGE_KEY);
    return null;
  } catch {
    return null;
  }
};

const saveLocalRates = (data: CurrencyRatesResponse) => {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota / private mode errors
  }
};

export const currencyApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCurrencyRates: builder.query<CurrencyRatesResponse, void>({
      async queryFn(_arg, _api, _extraOptions, fetchWithBQ) {
        // 1. Check browser localStorage first
        const cached = getLocalRates();
        if (cached) {
          return { data: cached };
        }

        // 2. Otherwise fetch from your backend
        const result = await fetchWithBQ({
          url: "currency/rates",
          method: "GET",
          credentials: "include" as const,
        });

        if (result.error) {
          return { error: result.error };
        }

        const data = result.data as CurrencyRatesResponse;
        saveLocalRates(data);

        return { data };
      },
      keepUnusedDataFor: 3600,
    }),

    refreshCurrencyRates: builder.mutation({
      query: () => ({
        url: "currency/refresh",
        method: "POST",
        credentials: "include" as const,
      }),
      async onQueryStarted(_arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          if (typeof window !== "undefined") {
            localStorage.removeItem(STORAGE_KEY);
          }
        } catch {
          // Ignore if refresh failed
        }
      },
    }),
  }),
});

export const {
  useGetCurrencyRatesQuery,
  useRefreshCurrencyRatesMutation,
} = currencyApi;