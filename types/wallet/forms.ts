import * as z from "zod";
import { formatCoinsToAmount, parseAmountToCoins } from "@/lib/amount";

export const MAX_TOP_UP_COINS = 10_000_000;
export const MIN_TRANSFER_COINS = 100;
export const MAX_TRANSFER_TITLE_LENGTH = 140;

export const paymentMethods = ["blik", "card", "transfer"] as const;

export type PaymentMethod = (typeof paymentMethods)[number];

export const amountText = z
  .string()
  .trim()
  .refine(
    (value) => parseAmountToCoins(value) !== null,
    "Enter an amount, for example 100,00",
  )
  .transform((value) => parseAmountToCoins(value)!);

export const topUpSchema = z.object({
  amount: amountText.pipe(
    z
      .number()
      .min(1, "Amount must be greater than zero")
      .max(
        MAX_TOP_UP_COINS,
        `You can top up at most ${formatCoinsToAmount(MAX_TOP_UP_COINS)} at once`,
      ),
  ),
  method: z.enum(paymentMethods),
});

export type TopUpForm = z.infer<typeof topUpSchema>;

export function createExternalTransferSchema(balance: number) {
  return z.object({
    amount: amountText.pipe(
      z
        .number()
        .min(
          MIN_TRANSFER_COINS,
          `The minimum transfer is ${formatCoinsToAmount(MIN_TRANSFER_COINS)}`,
        )
        .max(balance, "You don't have enough money in your wallet"),
    ),
    title: z
      .string()
      .trim()
      .max(
        MAX_TRANSFER_TITLE_LENGTH,
        `Title must be at most ${MAX_TRANSFER_TITLE_LENGTH} characters`,
      ),
  });
}

export type ExternalTransferForm = z.infer<
  ReturnType<typeof createExternalTransferSchema>
>;
