"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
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
  const [isEditing, setIsEditing] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(payoutAccountSchema),
    values: { iban: formatIban(user.payoutIban ?? "") },
  });

  useEffect(() => {
    if (isEditing) {
      setFocus("iban");
    }
  }, [isEditing, setFocus]);

  const onSubmit = async (values: PayoutAccountValues) => {
    try {
      await updatePayoutAccount(values);
      reset({ iban: formatIban(values.iban) });
      setIsEditing(false);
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
        disabled={!isEditing}
        error={errors.iban?.message}
        {...register("iban")}
      />
      {errors.root && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}
      {isEditing ? (
        <Button
          key="save"
          type="submit"
          disabled={isSubmitting}
          className="self-end px-4"
        >
          Zapisz rachunek
        </Button>
      ) : (
        <Button
          key="edit"
          type="button"
          variant="outline"
          onClick={() => setIsEditing(true)}
          className="self-end px-4"
        >
          Zmień rachunek
        </Button>
      )}
    </form>
  );
}
