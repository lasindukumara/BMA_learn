export interface CoursePrice {
  currency: string;
  price: number;
  monthlyPlan?: boolean;
  estimatedPrice?: number;
}

export interface CoursePricing {
  amount: number;
  currency: string;
  monthlyPlan: boolean;
  estimatedPrice?: number;
}

interface CoursePricingSource {
  price?: number | CoursePrice;
  monthlyPlan?: boolean;
  estimatedPrice?: number;
}

export const getCoursePricing = (
  course: CoursePricingSource,
): CoursePricing => {
  const priceObject =
    course.price !== null && typeof course.price === "object"
      ? course.price
      : undefined;
  const amount = Number(priceObject ? priceObject.price : course.price);
  const currency = priceObject?.currency || "USD";
  const monthlyPlan =
    priceObject?.monthlyPlan ?? course.monthlyPlan ?? false;
  const estimatedPrice =
    priceObject?.estimatedPrice ?? course.estimatedPrice;

  return {
    amount: Number.isFinite(amount) && amount >= 0 ? amount : 0,
    currency: /^[A-Za-z]{3}$/.test(currency) ? currency.toUpperCase() : "USD",
    monthlyPlan,
    estimatedPrice,
  };
};

export const formatCoursePrice = (
  amount: number,
  currency: string,
): string => {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
};
