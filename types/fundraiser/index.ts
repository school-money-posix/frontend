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
  iban: string;
  balance: number;
  isTreasurer: boolean;
};

export type FundraiserClass = {
  id: number;
  name: string;
  childrenCount: number;
  isTreasurer: boolean;
};
