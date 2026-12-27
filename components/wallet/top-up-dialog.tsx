"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowDownLeftIcon,
  CoinsIcon,
  CreditCardIcon,
  PlusIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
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
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useWallet } from "@/contexts/walletContext";
import { useRequest } from "@/hooks/use-request";
import {
  formatCoinsToAmount,
  formatCoinsToInput,
  parseAmountToCoins,
} from "@/lib/amount";
import { topUpSchema, type TopUpForm } from "@/types/wallet/forms";

const QUICK_AMOUNTS = [20, 50, 100, 200];

const METHODS = [
  {
    value: "blik",
    title: "BLIK",
    description: "Code from your banking app",
    Icon: CoinsIcon,
  },
  {
    value: "card",
    title: "Card",
    description: "Visa, Mastercard",
    Icon: CreditCardIcon,
  },
  {
    value: "transfer",
    title: "Bank transfer",
    description: "To the wallet account number · up to 1 business day",
    Icon: ArrowDownLeftIcon,
  },
] as const;

export function TopUpDialog() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="px-4">
          <PlusIcon />
          Top up wallet
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-base">Top up wallet</DialogTitle>
          <DialogDescription>
            Funds will appear in your wallet right after the payment is
            confirmed.
          </DialogDescription>
        </DialogHeader>
        <TopUpFormFields onClose={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function TopUpFormFields({ onClose }: { onClose: () => void }) {
  const request = useRequest();
  const { refresh } = useWallet();
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(topUpSchema),
    defaultValues: { amount: "100,00", method: "blik" as const },
  });
  const coins = parseAmountToCoins(useWatch({ control, name: "amount" }));

  const onSubmit = async (values: TopUpForm) => {
    try {
      await request("POST", "/wallet/top-up", values);
      refresh();
      toast.success(`Wallet topped up with ${formatCoinsToAmount(values.amount)}`);
      onClose();
    } catch {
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
      <div className="flex flex-col gap-2">
        <FormField
          label="Amount"
          inputMode="decimal"
          autoComplete="off"
          error={errors.amount?.message}
          {...register("amount")}
        />
        <div className="grid grid-cols-4 gap-2">
          {QUICK_AMOUNTS.map((amount) => (
            <Button
              key={amount}
              type="button"
              variant={coins === amount * 100 ? "secondary" : "outline"}
              onClick={() =>
                setValue("amount", formatCoinsToInput(amount * 100), {
                  shouldValidate: true,
                })
              }
            >
              {amount} zł
            </Button>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span id="payment-method" className="text-sm font-medium">
          Payment method
        </span>
        <Controller
          control={control}
          name="method"
          render={({ field }) => (
            <RadioGroup
              value={field.value}
              onValueChange={field.onChange}
              aria-labelledby="payment-method"
              className="gap-2"
            >
              {METHODS.map(({ value, title, description, Icon }) => (
                <Label
                  key={value}
                  htmlFor={`method-${value}`}
                  className="cursor-pointer gap-3 rounded-lg border p-3 font-normal has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent"
                >
                  <RadioGroupItem id={`method-${value}`} value={value} />
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <Icon className="size-4" />
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="font-medium">{title}</span>
                    <span className="text-xs text-muted-foreground">
                      {description}
                    </span>
                  </span>
                </Label>
              ))}
            </RadioGroup>
          )}
        />
      </div>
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
        <Button type="submit" disabled={isSubmitting} className="px-4">
          {coins ? `Top up ${formatCoinsToAmount(coins)}` : "Top up"}
        </Button>
      </DialogFooter>
    </form>
  );
}
