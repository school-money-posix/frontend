"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PencilSimpleIcon, PlusIcon } from "@phosphor-icons/react";
import { useState } from "react";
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
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useRequest } from "@/hooks/use-request";
import { getTodayIsoDate } from "@/lib/date";
import type { Child } from "@/types/child";
import { childSchema, type ChildForm } from "@/types/child/forms";

export function ChildDialog({
  child,
  onSaved,
}: {
  child?: Child;
  onSaved: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {child ? (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Edit ${child.firstName} ${child.lastName}`}
            className="text-muted-foreground"
          >
            <PencilSimpleIcon />
          </Button>
        ) : (
          <Button className="px-4">
            <PlusIcon />
            Add child
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-base">
            {child ? "Edit child" : "Add child"}
          </DialogTitle>
          <DialogDescription>
            A child&apos;s details are visible to their parents and their class
            treasurer.
          </DialogDescription>
        </DialogHeader>
        <ChildFormFields
          child={child}
          onSaved={onSaved}
          onClose={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function ChildFormFields({
  child,
  onSaved,
  onClose,
}: {
  child?: Child;
  onSaved: () => void;
  onClose: () => void;
}) {
  const request = useRequest();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(childSchema),
    defaultValues: {
      firstName: child?.firstName ?? "",
      lastName: child?.lastName ?? "",
      birthDate: child?.birthDate ?? "",
    },
  });

  const onSubmit = async (values: ChildForm) => {
    try {
      if (child) {
        await request("PUT", `/children/${child.id}`, values);
      } else {
        await request("POST", "/children", values);
      }
      onSaved();
      toast.success(child ? "Changes saved" : "Child added");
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
      <div className="flex gap-4">
        <FormField
          label="First name"
          autoComplete="off"
          error={errors.firstName?.message}
          {...register("firstName")}
        />
        <FormField
          label="Last name"
          autoComplete="off"
          error={errors.lastName?.message}
          {...register("lastName")}
        />
      </div>
      <FormField
        label="Date of birth"
        type="date"
        max={getTodayIsoDate()}
        error={errors.birthDate?.message}
        {...register("birthDate")}
      />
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
          Save
        </Button>
      </DialogFooter>
    </form>
  );
}
