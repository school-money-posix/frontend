"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PlusIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormField } from "@/components/form-field";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useRequest } from "@/hooks/use-request";
import { createClassSchema, type CreateClassForm } from "@/types/class/forms";

export function CreateClassDialog() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="px-4">
          <PlusIcon />
          Create class
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-base">Create class</DialogTitle>
          <DialogDescription>
            After creating you become the class treasurer and get an access code
            for parents.
          </DialogDescription>
        </DialogHeader>
        <CreateClassFormFields onClose={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function CreateClassFormFields({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const request = useRequest();
  const approvalId = useId();
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createClassSchema),
    defaultValues: { name: "", school: "", requiresApproval: true },
  });

  const onSubmit = async (values: CreateClassForm) => {
    try {
      const res = await request("POST", "/classes", values);
      const created: { id: number } = await res.json();
      toast.success("Class created");
      onClose();
      router.push(`/classes/${created.id}`);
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
      <FormField
        label="Class name"
        autoComplete="off"
        placeholder="3B"
        error={errors.name?.message}
        {...register("name")}
      />
      <FormField
        label="School"
        autoComplete="off"
        placeholder="Primary School No. 12"
        error={errors.school?.message}
        {...register("school")}
      />
      <div className="flex items-start gap-2">
        <Controller
          control={control}
          name="requiresApproval"
          render={({ field }) => (
            <Checkbox
              id={approvalId}
              checked={field.value}
              onCheckedChange={(checked) => field.onChange(checked === true)}
              className="mt-0.5"
            />
          )}
        />
        <div className="flex flex-col gap-1">
          <Label htmlFor={approvalId}>Require enrollment approval</Label>
          <p className="text-xs text-muted-foreground">
            A child joins the class only after your approval, even with a valid
            code.
          </p>
        </div>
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
          Create class
        </Button>
      </DialogFooter>
    </form>
  );
}
