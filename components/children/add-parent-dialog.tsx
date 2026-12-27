"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlusIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormField } from "@/components/form-field";
import { Badge } from "@/components/ui/badge";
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
import { UserAvatar } from "@/components/user-avatar";
import { useUser } from "@/contexts/userContext";
import { useRequest } from "@/hooks/use-request";
import type { Child } from "@/types/child";
import { addParentSchema, type AddParentForm } from "@/types/child/forms";

const EMAIL_ERRORS: Record<number, string> = {
  404: "No SchoolMoney account uses this email",
  409: "This person is already a parent of this child",
};

export function AddParentDialog({
  child,
  onAdded,
}: {
  child: Child;
  onAdded: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="flex-1">
          <UserPlusIcon />
          Add parent
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-base">Add parent</DialogTitle>
          <DialogDescription>
            The other parent will see the child, their class and fundraisers.
            They must have a SchoolMoney account.
          </DialogDescription>
        </DialogHeader>
        <CurrentParents child={child} />
        <AddParentFormFields
          childId={child.id}
          onAdded={onAdded}
          onClose={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function CurrentParents({ child }: { child: Child }) {
  const { user } = useUser();

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-xs text-muted-foreground">
        Current parents · {child.firstName} {child.lastName}
      </h3>
      <ul className="flex flex-col divide-y rounded-lg border">
        {child.parents.map((parent) => {
          const isCurrentUser = parent.id === user?.id;

          return (
            <li key={parent.id} className="flex items-center gap-3 p-3">
              <UserAvatar person={parent} />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">
                  {parent.firstName} {parent.lastName}
                </span>
                {isCurrentUser && (
                  <span className="truncate text-xs text-muted-foreground">
                    {user?.email}
                  </span>
                )}
              </div>
              {isCurrentUser && <Badge variant="secondary">You</Badge>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function AddParentFormFields({
  childId,
  onAdded,
  onClose,
}: {
  childId: number;
  onAdded: () => void;
  onClose: () => void;
}) {
  const request = useRequest();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(addParentSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: AddParentForm) => {
    try {
      await request("POST", `/children/${childId}/parents`, values);
      onAdded();
      toast.success("Parent added");
      onClose();
    } catch (error) {
      const message =
        error instanceof Response ? EMAIL_ERRORS[error.status] : undefined;
      if (message) {
        setError("email", { message }, { shouldFocus: true });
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
      <FormField
        label="Other parent's email"
        type="email"
        autoComplete="off"
        error={errors.email?.message}
        {...register("email")}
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
          <UserPlusIcon />
          Add parent
        </Button>
      </DialogFooter>
    </form>
  );
}
