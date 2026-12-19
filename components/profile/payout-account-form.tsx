"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/hooks/use-profile";
import { formatIban } from "@/lib/iban";
import type { User } from "@/types/user";
import {
  payoutAccountSchema,
  type PayoutAccountForm as PayoutAccountValues,
} from "@/types/user/forms";

export function PayoutAccountForm({ user }: { user: User }) {
  const { updatePayoutAccount } = useProfile();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(payoutAccountSchema),
    values: { iban: formatIban(user.payoutIban ?? "") },
  });

  const onSubmit = async (values: PayoutAccountValues) => {
    try {
      await updatePayoutAccount(values);
      toast.success("Zapisano rachunek do wypłat");
    } catch {
      setError("root", { message: "Coś poszło nie tak. Spróbuj ponownie." });
    }
  };

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <FormField
        label="Numer rachunku"
        placeholder="PL00 0000 0000 0000 0000 0000 0000"
        autoComplete="off"
        error={errors.iban?.message}
        {...register("iban")}
      />
      {errors.root && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting} className="self-end px-4">
        Zapisz rachunek
      </Button>
    </form>
  );
}
