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

const plainAmountFormat = new Intl.NumberFormat("pl-PL", {
  minimumFractionDigits: 2,
  useGrouping: "always",
});

export function formatCoinsToAmount(coins: number) {
  return amountFormat.format(coins / 100);
}

export function formatCoinsToSignedAmount(coins: number) {
  return signedAmountFormat.format(coins / 100);
}

export function formatCollectedAmount(collected: number, target: number) {
  return `${plainAmountFormat.format(collected / 100)} / ${formatCoinsToAmount(target)}`;
}

export function parseAmountToCoins(value: string) {
  const amount = value.replace(/\s/g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(amount)) {
    return null;
  }
  const [zloty, grosz = ""] = amount.split(".");
  return Number(zloty) * 100 + Number(grosz.padEnd(2, "0"));
}

export function formatCoinsToInput(coins: number) {
  return (coins / 100).toFixed(2).replace(".", ",");
}
