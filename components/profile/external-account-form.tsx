"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/hooks/use-profile";
import { formatIban, formatIbanInput } from "@/lib/iban";
import type { User } from "@/types/user";
import {
  externalAccountSchema,
  type ExternalAccountForm as ExternalAccountValues,
} from "@/types/user/forms";

export function ExternalAccountForm({ user }: { user: User }) {
  const { updateExternalAccount } = useProfile();
  const [isChanging, setIsChanging] = useState(false);
  const isEditing = isChanging || !user.externalIban;
  const {
    register,
    handleSubmit,
    reset,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(externalAccountSchema),
    values: { iban: formatIban(user.externalIban ?? "") },
  });
  const ibanField = register("iban");

  useEffect(() => {
    if (isChanging) {
      setFocus("iban");
    }
  }, [isChanging, setFocus]);

  const handleIbanChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const textBeforeCaret = input.value.slice(0, input.selectionStart!);
    const caret = formatIbanInput(textBeforeCaret).length;
    input.value = formatIbanInput(input.value);
    input.setSelectionRange(caret, caret);
    return ibanField.onChange(event);
  };

  const onSubmit = async (values: ExternalAccountValues) => {
    try {
      await updateExternalAccount(values);
      reset({ iban: formatIban(values.iban) });
      setIsChanging(false);
      toast.success("External account saved");
    } catch {
      setError("root", { message: "Something went wrong. Please try again." });
    }
  };

  const handleCancel = () => {
    reset();
    setIsChanging(false);
  };

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <FormField
        label="Account number"
        placeholder="PL00 0000 0000 0000 0000 0000 0000"
        autoComplete="off"
        disabled={!isEditing}
        error={errors.iban?.message}
        {...ibanField}
        onChange={handleIbanChange}
      />
      {errors.root && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}
      {isEditing ? (
        <div className="flex gap-2 self-end">
          {isChanging && (
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={handleCancel}
              className="px-4"
            >
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isSubmitting} className="px-4">
            Save account
          </Button>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsChanging(true)}
          className="self-end px-4"
        >
          Change account
        </Button>
      )}
    </form>
  );
}
