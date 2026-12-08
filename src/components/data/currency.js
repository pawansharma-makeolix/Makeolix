
export const CURRENCY_CONFIG = {
  USD: {
    label: "US",
    symbol: "$",
    rate: 1,
  },
  AED: {
    label: "AED",
    symbol: "AED",
    rate: 3.67,
  },
  CAD: {
    label: "CAD",
    symbol: "CAD",
    rate: 1.43,
  },
  GBP: {
    label: "GBP",
    symbol: "£",
    rate: 0.77,
  },
};

export const convertPrice = (price, currency = "USD") => {
  if (price === null || price === undefined || price === "") {
    return null;
  }

  const numericPrice = Number(
    String(price).replace(/[^0-9.-]/g, "")
  );

  if (!Number.isFinite(numericPrice)) {
    return null;
  }

  const rate = CURRENCY_CONFIG[currency]?.rate ?? 1;

  return numericPrice * rate;
};

export const formatPrice = (price, currency = "USD") => {
  const convertedPrice = convertPrice(price, currency);

  if (convertedPrice === null) return "";

  const config = CURRENCY_CONFIG[currency];

  const formattedAmount = convertedPrice.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return currency === "USD"
    ? `$${formattedAmount}`
    : `${config.symbol} ${formattedAmount}`;
};
