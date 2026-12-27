import * as z from "zod";
import { formatCoinsToAmount, parseAmountToCoins } from "@/lib/amount";
import { amountText, MAX_TRANSFER_TITLE_LENGTH } from "@/types/wallet/forms";

export const MAX_GOAL_LENGTH = 100;
export const MAX_DESCRIPTION_LENGTH = 1000;
export const MAX_AMOUNT_PER_CHILD_COINS = 10_000_000;
export const MAX_INVOICE_DESCRIPTION_LENGTH = 140;

const MAX_INVOICE_BYTES = 10 * 1024 * 1024;

export const INVOICE_EXTENSIONS: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
};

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

export const amountTypes = ["full", "part"] as const;

export type AmountType = (typeof amountTypes)[number];

export function createPaySchema({
  amountDue,
  balance,
  needsConfirmation,
}: {
  amountDue: number;
  balance: number;
  needsConfirmation: boolean;
}) {
  return z.object({
    childId: z
      .string()
      .min(1, "Choose the child you are paying for")
      .transform(Number),
    amountType: z.enum(amountTypes),
    amount: amountText.pipe(
      z
        .number()
        .min(1, "Amount must be greater than zero")
        .max(amountDue, `You can pay at most ${formatCoinsToAmount(amountDue)}`)
        .max(balance, "You don't have enough money in your wallet"),
    ),
    confirmed: needsConfirmation
      ? z.literal(true, {
          error: "Confirm that you are paying for another parent's child",
        })
      : z.boolean(),
  });
}

export type PayForm = z.infer<ReturnType<typeof createPaySchema>>;

export const invoiceSchema = z.object({
  file: z
    .file("Choose a file")
    .min(1, "The file is empty")
    .max(MAX_INVOICE_BYTES, "File must be at most 10 MB")
    .mime(Object.keys(INVOICE_EXTENSIONS), "Choose a PDF, JPG or PNG file"),
  description: z
    .string()
    .trim()
    .min(1, "Enter a description")
    .max(
      MAX_INVOICE_DESCRIPTION_LENGTH,
      `Description must be at most ${MAX_INVOICE_DESCRIPTION_LENGTH} characters`,
    ),
  amount: amountText.pipe(
    z.number().min(1, "Amount must be greater than zero"),
  ),
  date: z.iso.date("Enter the invoice date"),
});

export type InvoiceForm = z.infer<typeof invoiceSchema>;

const operationTitle = z
  .string()
  .trim()
  .min(1, "Enter a title")
  .max(
    MAX_TRANSFER_TITLE_LENGTH,
    `Title must be at most ${MAX_TRANSFER_TITLE_LENGTH} characters`,
  );

export function createPayoutSchema(balance: number) {
  return z.object({
    amount: amountText.pipe(
      z
        .number()
        .min(1, "Amount must be greater than zero")
        .max(balance, "There isn't enough money in the fundraiser account"),
    ),
    title: operationTitle,
  });
}

export function createReturnSchema({
  paidOutAmount,
  walletBalance,
}: {
  paidOutAmount: number;
  walletBalance: number;
}) {
  return z.object({
    amount: amountText.pipe(
      z
        .number()
        .min(1, "Amount must be greater than zero")
        .max(
          paidOutAmount,
          `You can return at most ${formatCoinsToAmount(paidOutAmount)}`,
        )
        .max(walletBalance, "You don't have enough money in your wallet"),
    ),
    title: operationTitle,
  });
}

export type PayoutForm = z.infer<ReturnType<typeof createPayoutSchema>>;
