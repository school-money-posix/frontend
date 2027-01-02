import type { ClassChild, ClassPerson } from "@/types/class";

export type Fundraiser = {
  id: number;
  class: { id: number; name: string };
  goal: string;
  description: string;
  logoUrl: string | null;
  startDate: string;
  endDate: string;
  amountPerChild: number;
  childrenCount: number;
  targetAmount: number;
  collectedAmount: number;
  paidOutAmount: number;
  iban: string;
  balance: number;
  closedAt: string | null;
  isBlocked: boolean;
  isTreasurer: boolean;
};

export type FundraiserStatus = "open" | "closed" | "blocked";

export type PaymentStatus = "unpaid" | "partial" | "paid";

export type FundraiserChild = ClassPerson & {
  paidAmount: number;
  status: PaymentStatus;
  hasLeft: boolean;
};

export type FundraiserDetails = Fundraiser & {
  children: FundraiserChild[];
};

export type PayableChild = FundraiserChild & {
  parents: ClassChild["parents"];
  isMine: boolean;
  amountDue: number;
};

export type Payment = {
  id: number;
  child: ClassPerson;
  paidBy: ClassPerson;
  amount: number;
  isClosingRefund: boolean;
  createdAt: string;
};

export type Payout = {
  id: number;
  amount: number;
  title: string;
  createdAt: string;
};

export type Invoice = {
  id: number;
  description: string;
  amount: number;
  date: string;
};

export type ClosingRefund = {
  child: ClassPerson;
  paidBy: ClassPerson;
  paidAmount: number;
  amount: number;
};

export type HistoryEntry =
  | { type: "payment"; createdAt: string; payment: Payment }
  | { type: "payout"; createdAt: string; payout: Payout }
  | { type: "closing"; createdAt: string; refunds: Payment[] };

export type FundraiserClass = {
  id: number;
  name: string;
  childrenCount: number;
  isBlocked: boolean;
  isTreasurer: boolean;
};
