const amountFormat = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  useGrouping: "always",
});

const signedAmountFormat = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  useGrouping: "always",
  signDisplay: "exceptZero",
});

export function formatCoinsToAmount(coins: number) {
  return amountFormat.format(coins / 100);
}

export function formatCoinsToSignedAmount(coins: number) {
  return signedAmountFormat.format(coins / 100);
}
