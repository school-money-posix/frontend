export type Wallet = {
  iban: string;
  balance: number;
};

export type Transaction = {
  id: number;
  direction: "in" | "out";
  status: "pending" | "completed";
  amount: number;
  title: string;
  details: string | null;
  createdAt: string;
};

export type TransactionFilter = "all" | Transaction["direction"];

export type TransactionPage = {
  items: Transaction[];
  total: number;
};
