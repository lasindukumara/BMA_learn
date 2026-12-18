"use client";
import React from "react";
import { useSelector } from "react-redux";
import { CURRENCIES } from "@/data/localization";
import { useGetCurrencyRatesQuery } from "@/redux/features/currency/currencyApi";

const currencySymbols: Record<string, string> = {};
CURRENCIES.forEach(({ code, symbol }) => {
  currencySymbols[code.toUpperCase()] = symbol;
});

const Currency_Converter = ({
  amount,
  fromCurrency,
  toCurrency,
}: {
  amount: number;
  fromCurrency: string;
  toCurrency?: string;
}) => {
  const { user } = useSelector(
    (state: { auth: { user?: { preferences?: { currency?: string } } } }) =>
      state.auth
  );

  const resolvedFromCurrency = fromCurrency?.toUpperCase();
  const resolvedToCurrency = (
    toCurrency ||
    user?.preferences?.currency ||
    "LKR"
  ).toUpperCase();

  const isSameCurrency = resolvedFromCurrency === resolvedToCurrency;
  const shouldSkip =
    !amount || !resolvedFromCurrency || !resolvedToCurrency || isSameCurrency;

  const { data, isError, isLoading } = useGetCurrencyRatesQuery(undefined, {
    skip: shouldSkip,
  });

  if (!amount || !resolvedFromCurrency || !resolvedToCurrency) {
    return null;
  }

  const currencySymbol =
    currencySymbols[resolvedToCurrency] || resolvedToCurrency;

  // Shortcut when currencies match (no API call triggered)
  if (isSameCurrency) {
    const formatted = Number(amount).toFixed(2);
    return formatted === "0.00" ? null : (
      <span>
        {currencySymbol} {formatted}
      </span>
    );
  }

  if (isLoading) {
    return null;
  }

  if (isError || !data?.rates) {
    return <span>Error fetching conversion rate</span>;
  }

  const fromRate = data.rates[resolvedFromCurrency];
  const toRate = data.rates[resolvedToCurrency];

  if (!fromRate || !toRate) {
    return (
      <span>
        Rate not found for {resolvedFromCurrency} to {resolvedToCurrency}
      </span>
    );
  }

  // Cross-rate conversion via USD base
  const convertedAmount = ((Number(amount) / fromRate) * toRate).toFixed(2);

  if (convertedAmount === "0.00") {
    return null;
  }

  return (
    <span>
      {currencySymbol} {convertedAmount}
    </span>
  );
};

export default Currency_Converter;