import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldIcon, type Icon } from "@phosphor-icons/react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { DialogFooter, DialogLock } from "@/components/ui/dialog";
import { useRequest } from "@/hooks/use-request";
import {
  formatCoinsToAmount,
  formatCoinsToInput,
  parseAmountToCoins,
} from "@/lib/amount";
import { FUNDRAISER_CHANGED } from "@/lib/fundraiser";
import type { createPayoutSchema, PayoutForm } from "@/types/fundraiser/forms";

export function PayoutFormFields({
  path,
  schema,
  quickAmounts,
  note,
  submitLabel,
  SubmitIcon,
  successLabel,
  notEnoughMoneyMessage,
  onChanged,
  onClose,
}: {
  path: string;
  schema: ReturnType<typeof createPayoutSchema>;
  quickAmounts: { label: string; amount: number }[];
  note: string;
  submitLabel: string;
  SubmitIcon: Icon;
  successLabel: string;
  notEnoughMoneyMessage: string;
  onChanged: () => void;
  onClose: () => void;
}) {
  const request = useRequest();
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { amount: "", title: "" },
  });
  const coins = parseAmountToCoins(useWatch({ control, name: "amount" }));

  const onSubmit = async (values: PayoutForm) => {
    try {
      await request("POST", path, values);
    } catch (error) {
      if (error instanceof Response && error.status === 422) {
        setError(
          "amount",
          { message: notEnoughMoneyMessage },
          { shouldFocus: true },
        );
        onChanged();
        return;
      }
      if (error instanceof Response && error.status === 409) {
        toast.error(FUNDRAISER_CHANGED);
        onClose();
        onChanged();
        return;
      }
      setError("root", { message: "Something went wrong. Please try again." });
      return;
    }
    toast.success(`${successLabel} ${formatCoinsToAmount(values.amount)}`);
    onClose();
    onChanged();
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
          placeholder="0,00"
          error={errors.amount?.message}
          {...register("amount")}
        />
        <div className="flex flex-wrap gap-2">
          {quickAmounts.map(({ label, amount }) => (
            <Button
              key={label}
              type="button"
              variant={coins === amount ? "secondary" : "outline"}
              size="sm"
              onClick={() =>
                setValue("amount", formatCoinsToInput(amount), {
                  shouldValidate: true,
                })
              }
            >
              {label} · {formatCoinsToAmount(amount)}
            </Button>
          ))}
        </div>
      </div>
      <FormField
        label="Operation title"
        autoComplete="off"
        error={errors.title?.message}
        {...register("title")}
      />
      <p className="flex items-start gap-2 rounded-lg bg-muted px-3 py-2.5 text-xs text-muted-foreground">
        <ShieldIcon className="mt-0.5 size-4 shrink-0" />
        {note}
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
        <Button type="submit" disabled={isSubmitting} className="px-4">
          <SubmitIcon />
          {coins ? `${submitLabel} ${formatCoinsToAmount(coins)}` : submitLabel}
        </Button>
      </DialogFooter>
    </form>
  );
}
