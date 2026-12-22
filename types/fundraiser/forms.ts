import * as z from "zod";
import { formatCoinsToAmount, parseAmountToCoins } from "@/lib/amount";

export const MAX_GOAL_LENGTH = 100;
export const MAX_DESCRIPTION_LENGTH = 1000;
export const MAX_AMOUNT_PER_CHILD_COINS = 10_000_000;

export const fundraiserSchema = z
  .object({
    goal: z
      .string()
      .trim()
      .min(1, "Enter the fundraiser goal")
      .max(MAX_GOAL_LENGTH, `Goal must be at most ${MAX_GOAL_LENGTH} characters`),
    description: z
      .string()
      .trim()
      .min(1, "Describe what the money is for")
      .max(
        MAX_DESCRIPTION_LENGTH,
        `Description must be at most ${MAX_DESCRIPTION_LENGTH} characters`,
      ),
    startDate: z.iso.date("Enter a start date"),
    endDate: z.iso.date("Enter an end date"),
    amountPerChild: z
      .string()
      .trim()
      .refine(
        (value) => parseAmountToCoins(value) !== null,
        "Enter an amount, for example 40,00",
      )
      .transform((value) => parseAmountToCoins(value)!)
      .pipe(
        z
          .number()
          .min(1, "Amount must be greater than zero")
          .max(
            MAX_AMOUNT_PER_CHILD_COINS,
            `Amount must be at most ${formatCoinsToAmount(MAX_AMOUNT_PER_CHILD_COINS)}`,
          ),
      ),
  })
  .refine((form) => form.endDate >= form.startDate, {
    path: ["endDate"],
    message: "End date can't be before the start date",
  });

export type FundraiserForm = z.infer<typeof fundraiserSchema>;
