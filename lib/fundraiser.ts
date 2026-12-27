import type {
  Fundraiser,
  FundraiserChild,
  FundraiserStatus,
  HistoryEntry,
  PayableChild,
  Payment,
  Payout,
} from "@/types/fundraiser";

export const FUNDRAISER_CHANGED =
  "The fundraiser has changed in the meantime. Check it and try again.";

export function getFundraiserStatus(fundraiser: Fundraiser): FundraiserStatus {
  if (fundraiser.closedAt) {
    return "closed";
  }
  return fundraiser.isBlocked ? "blocked" : "open";
}

export function getAmountDue(
  child: Pick<FundraiserChild, "paidAmount">,
  amountPerChild: number,
) {
  return Math.max(amountPerChild - child.paidAmount, 0);
}

export function countPaidChildren(children: FundraiserChild[]) {
  return children.filter((child) => child.status === "paid").length;
}

export function sumAmounts(payments: Payment[]) {
  return payments.reduce((sum, { amount }) => sum + amount, 0);
}

export function sumPaidByUser(payments: Payment[], userId: number) {
  const paid = new Map<number, number>();
  for (const { child, paidBy, amount } of payments) {
    if (paidBy.id === userId) {
      paid.set(child.id, (paid.get(child.id) ?? 0) + amount);
    }
  }
  return paid;
}

export function findWithdrawablePayments(payments: Payment[], userId: number) {
  const paidByUser = sumPaidByUser(payments, userId);
  const withdrawable = new Map<number, number>();
  const seenChildren = new Set<number>();
  for (const { id, child, paidBy, amount } of payments) {
    if (paidBy.id !== userId || amount <= 0 || seenChildren.has(child.id)) {
      continue;
    }
    seenChildren.add(child.id);
    const total = paidByUser.get(child.id) ?? 0;
    if (total > 0) {
      withdrawable.set(id, total);
    }
  }
  return withdrawable;
}

export function buildHistory(
  payments: Payment[],
  payouts: Payout[],
  closingRefunds: Payment[],
): HistoryEntry[] {
  const entries: HistoryEntry[] = [
    ...payments.map((payment) => ({
      type: "payment" as const,
      createdAt: payment.createdAt,
      payment,
    })),
    ...payouts.map((payout) => ({
      type: "payout" as const,
      createdAt: payout.createdAt,
      payout,
    })),
  ];
  if (closingRefunds.length > 0) {
    entries.push({
      type: "closing",
      createdAt: closingRefunds[0].createdAt,
      refunds: closingRefunds,
    });
  }
  return entries.sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );
}

export function describeParents(child: PayableChild) {
  if (child.isMine) {
    return "Your child";
  }
  if (child.parents.length === 0) {
    return null;
  }
  const names = child.parents
    .map((parent) => `${parent.firstName} ${parent.lastName}`)
    .join(", ");
  return `${child.parents.length === 1 ? "Parent" : "Parents"}: ${names}`;
}
