"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  CalendarBlankIcon,
  LockSimpleIcon,
  PaperPlaneTiltIcon,
  WalletIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogLock,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useUser } from "@/contexts/userContext";
import { useWallet } from "@/contexts/walletContext";
import { useRequest } from "@/hooks/use-request";
import {
  formatCoinsToAmount,
  formatCoinsToInput,
} from "@/lib/amount";
import { formatIban } from "@/lib/iban";
import {
  createExternalTransferSchema,
  MIN_TRANSFER_COINS,
  type ExternalTransferForm,
} from "@/types/wallet/forms";

const DEFAULT_TITLE = "Withdrawal from SchoolMoney wallet";

export function ExternalTransferDialog({ balance }: { balance: number }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="px-4">
          <PaperPlaneTiltIcon />
          External transfer
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-base">External transfer</DialogTitle>
          <DialogDescription>
            Send money from your wallet to your external account.
          </DialogDescription>
        </DialogHeader>
        <ExternalTransferFormFields
          balance={balance}
          onClose={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function ExternalTransferFormFields({
  balance,
  onClose,
}: {
  balance: number;
  onClose: () => void;
}) {
  const { user } = useUser();
  const request = useRequest();
  const { refresh } = useWallet();
  const schema = useMemo(() => createExternalTransferSchema(balance), [balance]);
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { amount: "", title: DEFAULT_TITLE },
  });
  const externalIban = user?.externalIban;

  const onSubmit = async (values: ExternalTransferForm) => {
    try {
      await request("POST", "/wallet/external-transfer", values);
      refresh();
      toast.success(
        `Transfer of ${formatCoinsToAmount(values.amount)} has been sent`,
      );
      onClose();
    } catch (error) {
      if (error instanceof Response && error.status === 422) {
        setError(
          "amount",
          { message: "You don't have enough money in your wallet" },
          { shouldFocus: true },
        );
        return;
      }
      if (error instanceof Response && error.status === 409) {
        setError("root", {
          message: "Add your external account in your profile first.",
        });
        return;
      }
      setError("root", { message: "Something went wrong. Please try again." });
    }
  };

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <DialogLock active={isSubmitting} />
      <div className="flex items-center justify-between gap-2 rounded-lg bg-muted px-3 py-2.5">
        <span className="flex items-center gap-2 text-muted-foreground">
          <WalletIcon className="size-4" />
          Available balance
        </span>
        <span className="font-semibold">{formatCoinsToAmount(balance)}</span>
      </div>
      <div className="flex flex-col gap-2">
        <FormField
          label="Transfer amount"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0,00"
          error={errors.amount?.message}
          {...register("amount")}
        />
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>Minimum amount: {formatCoinsToAmount(MIN_TRANSFER_COINS)}</span>
          <Button
            type="button"
            variant="link"
            size="xs"
            disabled={balance === 0}
            onClick={() =>
              setValue("amount", formatCoinsToInput(balance), {
                shouldValidate: true,
              })
            }
            className="h-auto p-0 text-xs"
          >
            Withdraw all
          </Button>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Destination account</span>
        <div className="flex items-center gap-3 rounded-lg border p-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <LockSimpleIcon className="size-4" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {externalIban ? (
              <>
                <span className="font-medium wrap-anywhere">
                  {formatIban(externalIban)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {user?.firstName} {user?.lastName} · from your profile
                </span>
              </>
            ) : (
              <span className="text-muted-foreground">
                You haven&apos;t added an external account yet.
              </span>
            )}
          </div>
          <Button variant="ghost" size="xs" asChild>
            <Link href="/profile">{externalIban ? "Change" : "Add"}</Link>
          </Button>
        </div>
      </div>
      <FormField
        label="Transfer title"
        autoComplete="off"
        error={errors.title?.message}
        {...register("title")}
      />
      <p className="flex items-start gap-2 rounded-lg bg-warning px-3 py-2.5 text-xs text-warning-foreground">
        <CalendarBlankIcon className="mt-0.5 size-4 shrink-0" />
        The transfer will be completed within 1 business day. Until then the
        amount will be blocked in your wallet.
      </p>
      {errors.root && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={onClose}
          className="px-4"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting || !externalIban}
          className="px-4"
        >
          <PaperPlaneTiltIcon />
          Send transfer
        </Button>
      </DialogFooter>
    </form>
  );
}
