"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp";
import Link from "next/link";
import { useId, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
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
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { useChildren } from "@/hooks/use-children";
import { isClassBlocked, useRequest } from "@/hooks/use-request";
import type { Child } from "@/types/child";
import { joinClassSchema, type JoinClassForm } from "@/types/class/forms";

const cleanCode = (text: string) =>
  text.toUpperCase().replace(/[^A-Z0-9]/g, "");

export function JoinClassDialog({ onJoined }: { onJoined: () => void }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="px-4">
          Join class
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-base">Join class</DialogTitle>
          <DialogDescription>
            You get the access code from the class treasurer.
          </DialogDescription>
        </DialogHeader>
        <JoinClassContent
          onJoined={onJoined}
          onClose={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function JoinClassContent({
  onJoined,
  onClose,
}: {
  onJoined: () => void;
  onClose: () => void;
}) {
  const { children, hasError } = useChildren();

  if (hasError) {
    return (
      <p role="alert" className="text-sm text-destructive">
        Something went wrong. Please try again.
      </p>
    );
  }
  if (!children) {
    return <p className="text-sm text-muted-foreground">Loading children…</p>;
  }
  return (
    <JoinClassForm items={children} onJoined={onJoined} onClose={onClose} />
  );
}

function childOptionLabel(child: Child) {
  const name = `${child.firstName} ${child.lastName}`;
  if (!child.class) {
    return name;
  }
  return child.class.status === "pending"
    ? `${name} — awaiting approval (${child.class.name})`
    : `${name} — already in ${child.class.name}`;
}

function JoinClassForm({
  items,
  onJoined,
  onClose,
}: {
  items: Child[];
  onJoined: () => void;
  onClose: () => void;
}) {
  const request = useRequest();
  const childId = useId();
  const codeId = useId();
  const firstFree = items.find((child) => !child.class);
  const {
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(joinClassSchema),
    defaultValues: {
      childId: firstFree ? String(firstFree.id) : "",
      accessCode: "",
    },
  });

  const onSubmit = async (values: JoinClassForm) => {
    try {
      const res = await request("POST", "/classes/join", {
        childId: Number(values.childId),
        accessCode: values.accessCode,
      });
      const joined: { name: string; status: "pending" | "active" } =
        await res.json();
      toast.success(
        joined.status === "pending"
          ? `Request sent. The treasurer of class ${joined.name} needs to approve it.`
          : `Joined class ${joined.name}`,
      );
      onJoined();
      onClose();
    } catch (error) {
      const status = error instanceof Response ? error.status : null;
      if (status === 404) {
        setError("accessCode", { message: "No class has this access code" });
      } else if (error instanceof Response && (await isClassBlocked(error))) {
        setError("accessCode", {
          message: "This class is blocked, so you can't join it",
        });
      } else if (status === 409) {
        setError("root", {
          message:
            "This child already belongs to a class or waits for approval.",
        });
      } else {
        setError("root", {
          message: "Something went wrong. Please try again.",
        });
      }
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
        <Label htmlFor={childId} className="leading-5">
          Child
        </Label>
        <Controller
          control={control}
          name="childId"
          render={({ field }) => (
            <NativeSelect
              id={childId}
              disabled={!firstFree}
              aria-invalid={!!errors.childId}
              {...field}
            >
              {items.map((child) => (
                <option
                  key={child.id}
                  value={child.id}
                  disabled={!!child.class}
                >
                  {childOptionLabel(child)}
                </option>
              ))}
            </NativeSelect>
          )}
        />
        {!firstFree && (
          <p className="text-sm text-muted-foreground">
            {items.length === 0
              ? "You haven't added any children yet. "
              : "All your children are already in a class. "}
            <Link href="/children" className="text-foreground underline">
              Add a child
            </Link>{" "}
            first.
          </p>
        )}
        {errors.childId && (
          <p className="text-sm text-destructive">{errors.childId.message}</p>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={codeId} className="leading-5">
          Access code
        </Label>
        <Controller
          control={control}
          name="accessCode"
          render={({ field }) => (
            <InputOTP
              id={codeId}
              maxLength={6}
              pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
              pasteTransformer={cleanCode}
              value={field.value}
              onChange={(value) => field.onChange(cleanCode(value))}
              onBlur={field.onBlur}
              disabled={isSubmitting}
              aria-invalid={!!errors.accessCode}
              aria-describedby={
                errors.accessCode ? `${codeId}-error` : undefined
              }
              autoCapitalize="characters"
              containerClassName="w-full"
            >
              <InputOTPGroup className="flex-1">
                <InputOTPSlot index={0} className="h-10 flex-1" />
                <InputOTPSlot index={1} className="h-10 flex-1" />
                <InputOTPSlot index={2} className="h-10 flex-1" />
              </InputOTPGroup>
              <InputOTPSeparator />
              <InputOTPGroup className="flex-1">
                <InputOTPSlot index={3} className="h-10 flex-1" />
                <InputOTPSlot index={4} className="h-10 flex-1" />
                <InputOTPSlot index={5} className="h-10 flex-1" />
              </InputOTPGroup>
            </InputOTP>
          )}
        />
        {errors.accessCode && (
          <p id={`${codeId}-error`} className="text-sm text-destructive">
            {errors.accessCode.message}
          </p>
        )}
      </div>
      <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
        If the treasurer requires approval, the child appears in the class after
        they accept.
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
          disabled={isSubmitting || !firstFree}
          className="px-4"
        >
          Join
        </Button>
      </DialogFooter>
    </form>
  );
}
