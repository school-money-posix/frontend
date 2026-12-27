"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckIcon } from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { FormField } from "@/components/form-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogLock,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserAvatar } from "@/components/user-avatar";
import { useWallet } from "@/contexts/walletContext";
import { useRequest } from "@/hooks/use-request";
import {
  formatCoinsToAmount,
  formatCoinsToInput,
  parseAmountToCoins,
} from "@/lib/amount";
import { describeParents } from "@/lib/fundraiser";
import { cn } from "@/lib/utils";
import type { Fundraiser, PayableChild } from "@/types/fundraiser";
import {
  createPaySchema,
  type AmountType,
  type PayForm,
} from "@/types/fundraiser/forms";

type ChildTab = "mine" | "other";

const OPTION_CLASS =
  "cursor-pointer gap-3 rounded-lg border p-3 font-normal has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent has-[[data-disabled]]:cursor-not-allowed has-[[data-disabled]]:opacity-50";

export function PayDialog({
  open,
  onOpenChange,
  fundraiser,
  items,
  initialChildId,
  onPaid,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fundraiser: Fundraiser;
  items: PayableChild[];
  initialChildId: number | null;
  onPaid: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">
            Pay for the fundraiser
          </DialogTitle>
          <DialogDescription>
            {fundraiser.goal} · {formatCoinsToAmount(fundraiser.amountPerChild)}{" "}
            per child. The money will be taken from your wallet.
          </DialogDescription>
        </DialogHeader>
        <PayFormFields
          fundraiser={fundraiser}
          items={items}
          initialChildId={initialChildId}
          onPaid={onPaid}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function PayFormFields({
  fundraiser,
  items,
  initialChildId,
  onPaid,
  onClose,
}: {
  fundraiser: Fundraiser;
  items: PayableChild[];
  initialChildId: number | null;
  onPaid: () => void;
  onClose: () => void;
}) {
  const request = useRequest();
  const { wallet, refresh } = useWallet();
  const hasOwnChildren = items.some((child) => child.isMine);
  const myChildren = items.filter(
    (child) => child.isMine && child.amountDue > 0,
  );
  const otherChildren = items.filter(
    (child) => !child.isMine && child.amountDue > 0,
  );
  const initialChild =
    items.find((child) => child.id === initialChildId) ?? myChildren[0];
  const [tab, setTab] = useState<ChildTab>(
    initialChild?.isMine || (!initialChild && hasOwnChildren)
      ? "mine"
      : "other",
  );
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<number | undefined>(
    initialChild?.id,
  );
  const selected = items.find((child) => child.id === selectedId);
  const balance = wallet?.balance;
  const amountDue = selected?.amountDue ?? Number.MAX_SAFE_INTEGER;
  const needsConfirmation = selected ? !selected.isMine : false;
  const schema = useMemo(
    () =>
      createPaySchema({
        amountDue,
        balance: balance ?? Number.MAX_SAFE_INTEGER,
        needsConfirmation,
      }),
    [amountDue, balance, needsConfirmation],
  );
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    setFocus,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      childId: initialChild ? String(initialChild.id) : "",
      amountType: "full" as AmountType,
      amount: initialChild ? formatCoinsToInput(initialChild.amountDue) : "",
      confirmed: false,
    },
  });
  const [amountType, amount] = useWatch({
    control,
    name: ["amountType", "amount"],
  });
  const coins = parseAmountToCoins(amount);
  const searchText = query.trim().toLocaleLowerCase("pl");
  const foundChildren = otherChildren.filter((child) =>
    `${child.firstName} ${child.lastName}`
      .toLocaleLowerCase("pl")
      .includes(searchText),
  );

  const selectChild = (child?: PayableChild) => {
    setSelectedId(child?.id);
    setValue("childId", child ? String(child.id) : "");
    setValue("amountType", "full");
    setValue("amount", child ? formatCoinsToInput(child.amountDue) : "");
    setValue("confirmed", false);
    clearErrors();
  };

  const changeTab = (value: string) => {
    const next = value as ChildTab;
    setTab(next);
    setQuery("");
    selectChild(next === "mine" ? myChildren[0] : undefined);
  };

  const changeAmountType = (value: AmountType) => {
    setValue("amountType", value);
    clearErrors("amount");
    if (value === "part") {
      setValue("amount", "");
      setFocus("amount");
    } else if (selected) {
      setValue("amount", formatCoinsToInput(selected.amountDue));
    }
  };

  const onSubmit = async (values: PayForm) => {
    const child = items.find(({ id }) => id === values.childId);
    try {
      await request("POST", `/fundraisers/${fundraiser.id}/payments`, {
        childId: values.childId,
        amount: values.amount,
      });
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
          message: `The amount left to pay for ${child?.firstName} has changed. Check it and try again.`,
        });
        onPaid();
        return;
      }
      setError("root", { message: "Something went wrong. Please try again." });
      return;
    }
    refresh();
    toast.success(
      `Paid ${formatCoinsToAmount(values.amount)} for ${child?.firstName}`,
    );
    onPaid();
    onClose();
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
        <span className="text-sm font-medium">Who are you paying for?</span>
        <Tabs value={tab} onValueChange={changeTab} className="gap-2">
          <TabsList className="w-full">
            <TabsTrigger value="mine">My children</TabsTrigger>
            <TabsTrigger value="other">Another child in the class</TabsTrigger>
          </TabsList>
          <TabsContent value="mine">
            <ChildOptions
              options={myChildren}
              selectedId={selectedId}
              onSelect={selectChild}
              emptyText={
                hasOwnChildren
                  ? "All your children are paid for."
                  : "You have no children in this class."
              }
            />
          </TabsContent>
          <TabsContent value="other" className="flex flex-col gap-2">
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Search children in class ${fundraiser.class.name}…`}
              aria-label="Search children"
              className="px-3 shadow-none"
            />
            <ChildOptions
              options={foundChildren}
              selectedId={selectedId}
              onSelect={selectChild}
              emptyText={
                searchText
                  ? "No children match your search."
                  : "No other children left to pay for."
              }
            />
          </TabsContent>
        </Tabs>
        {errors.childId && (
          <p className="text-sm text-destructive">{errors.childId.message}</p>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <span id="pay-amount-type" className="text-sm font-medium">
          Amount
        </span>
        <Controller
          control={control}
          name="amountType"
          render={({ field }) => (
            <RadioGroup
              value={field.value}
              onValueChange={(value) => changeAmountType(value as AmountType)}
              disabled={!selected}
              aria-labelledby="pay-amount-type"
              className="grid grid-cols-2 gap-2"
            >
              <Label htmlFor="amount-full" className={OPTION_CLASS}>
                <RadioGroupItem id="amount-full" value="full" />
                <span className="flex flex-col gap-0.5">
                  <span className="font-medium">Full amount</span>
                  <span className="text-xs text-muted-foreground">
                    {selected ? formatCoinsToAmount(selected.amountDue) : "—"}
                  </span>
                </span>
              </Label>
              <Label htmlFor="amount-part" className={OPTION_CLASS}>
                <RadioGroupItem id="amount-part" value="part" />
                <span className="flex flex-col gap-0.5">
                  <span className="font-medium">Part of the amount</span>
                  <span className="text-xs text-muted-foreground">
                    Enter your own
                  </span>
                </span>
              </Label>
            </RadioGroup>
          )}
        />
      </div>
      <FormField
        label="Payment amount"
        inputMode="decimal"
        autoComplete="off"
        placeholder="0,00"
        readOnly={amountType === "full"}
        error={errors.amount?.message}
        {...register("amount")}
      />
      <dl className="flex flex-col gap-2 rounded-lg bg-muted px-3 py-2.5">
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">Wallet balance</dt>
          <dd className="font-medium">
            {balance === undefined ? "—" : formatCoinsToAmount(balance)}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">After payment</dt>
          <dd
            className={cn(
              "font-semibold",
              balance !== undefined &&
                coins !== null &&
                coins > balance &&
                "text-destructive",
            )}
          >
            {balance === undefined || coins === null
              ? "—"
              : formatCoinsToAmount(balance - coins)}
          </dd>
        </div>
      </dl>
      {selected && !selected.isMine && (
        <Controller
          control={control}
          name="confirmed"
          render={({ field }) => (
            <div className="flex flex-col gap-2">
              <Label htmlFor="pay-confirm" className="gap-2 font-normal">
                <Checkbox
                  id="pay-confirm"
                  checked={field.value}
                  onCheckedChange={(checked) =>
                    field.onChange(checked === true)
                  }
                  aria-invalid={!!errors.confirmed}
                />
                I confirm the payment for another parent&apos;s child
              </Label>
              {errors.confirmed && (
                <p className="text-sm text-destructive">
                  {errors.confirmed.message}
                </p>
              )}
            </div>
          )}
        />
      )}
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
          <CheckIcon />
          {coins ? `Pay ${formatCoinsToAmount(coins)}` : "Pay"}
        </Button>
      </DialogFooter>
    </form>
  );
}

function ChildOptions({
  options,
  selectedId,
  onSelect,
  emptyText,
}: {
  options: PayableChild[];
  selectedId: number | undefined;
  onSelect: (child: PayableChild) => void;
  emptyText: string;
}) {
  if (options.length === 0) {
    return (
      <p className="py-4 text-center text-sm text-muted-foreground">
        {emptyText}
      </p>
    );
  }

  return (
    <RadioGroup
      value={selectedId === undefined ? "" : String(selectedId)}
      onValueChange={(value) =>
        onSelect(options.find((child) => String(child.id) === value)!)
      }
      aria-label="Child"
      className="max-h-64 gap-2 overflow-y-auto p-0.5"
    >
      {options.map((child) => (
        <Label
          key={child.id}
          htmlFor={`pay-child-${child.id}`}
          className={OPTION_CLASS}
        >
          <RadioGroupItem
            id={`pay-child-${child.id}`}
            value={String(child.id)}
          />
          <UserAvatar person={child} />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="font-medium">
              {child.firstName} {child.lastName}
            </span>
            <span className="text-xs text-muted-foreground">
              {describeParents(child)}
            </span>
          </span>
          <Badge variant="warning">
            {formatCoinsToAmount(child.amountDue)} to pay
          </Badge>
        </Label>
      ))}
    </RadioGroup>
  );
}
