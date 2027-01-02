"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckIcon, CoinsIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { FormField } from "@/components/form-field";
import { FundraiserSummary } from "@/components/fundraiser/fundraiser-summary";
import { ImageUpload } from "@/components/image-upload";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAvatar } from "@/hooks/use-avatar";
import { useRequest } from "@/hooks/use-request";
import { parseAmountToCoins, formatCoinsToInput } from "@/lib/amount";
import { CLASS_BLOCKED } from "@/lib/class";
import { getTodayIsoDate } from "@/lib/date";
import { FUNDRAISER_CHANGED } from "@/lib/fundraiser";
import { logoSchema, type AvatarChange } from "@/types/avatar/forms";
import type { Fundraiser } from "@/types/fundraiser";
import {
  fundraiserSchema,
  type FundraiserForm as FundraiserFormValues,
} from "@/types/fundraiser/forms";

export function FundraiserForm({
  classId,
  className,
  childrenCount,
  fundraiser,
}: {
  classId: number;
  className: string;
  childrenCount: number;
  fundraiser?: Fundraiser;
}) {
  const router = useRouter();
  const request = useRequest();
  const images = useAvatar();
  const [logo, setLogo] = useState<AvatarChange>();
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(fundraiserSchema),
    defaultValues: {
      goal: fundraiser?.goal ?? "",
      description: fundraiser?.description ?? "",
      startDate: fundraiser?.startDate ?? getTodayIsoDate(),
      endDate: fundraiser?.endDate ?? "",
      amountPerChild: fundraiser
        ? formatCoinsToInput(fundraiser.amountPerChild)
        : "",
    },
  });
  const [amount, startDate, endDate] = useWatch({
    control,
    name: ["amountPerChild", "startDate", "endDate"],
  });
  const returnPath = fundraiser
    ? `/fundraisers/${fundraiser.id}`
    : `/classes/${classId}`;

  const changeLogo = (change?: AvatarChange) => {
    if (logo) {
      URL.revokeObjectURL(logo.previewUrl);
    }
    setLogo(change);
  };

  const saveDetails = async (values: FundraiserFormValues) => {
    if (fundraiser) {
      await request("PUT", `/fundraisers/${fundraiser.id}`, values);
      return fundraiser.id;
    }
    const res = await request("POST", "/fundraisers", { classId, ...values });
    const created: Fundraiser = await res.json();
    return created.id;
  };

  const saveLogo = async (fundraiserId: number) => {
    const ownerPath = `/fundraisers/${fundraiserId}`;
    if (logo) {
      await images.upload(ownerPath, logo.file, "logo");
    }
    if (logo === null) {
      await images.remove(ownerPath, "logo");
    }
  };

  const onSubmit = async (values: FundraiserFormValues) => {
    let fundraiserId: number;
    try {
      fundraiserId = await saveDetails(values);
    } catch (error) {
      if (error instanceof Response && error.status === 409) {
        toast.error(fundraiser ? FUNDRAISER_CHANGED : CLASS_BLOCKED);
        router.push(returnPath);
        return;
      }
      setError("root", { message: "Something went wrong. Please try again." });
      return;
    }
    try {
      await saveLogo(fundraiserId);
      toast.success(fundraiser ? "Changes saved" : "Fundraiser created");
    } catch {
      toast.error(
        "The fundraiser was saved, but the logo was not. Edit the fundraiser to try again.",
      );
    }
    router.push(`/fundraisers/${fundraiserId}`);
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,740px)_340px]">
      <Card className="px-6">
        <form
          method="post"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-5"
        >
          <ImageUpload
            noun="logo"
            schema={logoSchema}
            currentUrl={fundraiser?.logoUrl ?? null}
            image={logo}
            disabled={isSubmitting}
            onChange={changeLogo}
            renderPreview={(url) => (
              <Avatar size="xl" className="size-16 rounded-xl after:rounded-xl">
                <AvatarImage
                  src={url ?? undefined}
                  alt=""
                  className="rounded-xl"
                />
                <AvatarFallback className="rounded-xl bg-accent text-accent-foreground">
                  <CoinsIcon className="size-7" />
                </AvatarFallback>
              </Avatar>
            )}
          />
          <FormField
            label="Fundraiser goal"
            autoComplete="off"
            placeholder="Theatre trip"
            error={errors.goal?.message}
            {...register("goal")}
          />
          <DescriptionField
            error={errors.description?.message}
            {...register("description")}
          />
          <div className="flex gap-4">
            <FormField
              label="Start date"
              type="date"
              error={errors.startDate?.message}
              {...register("startDate")}
            />
            <FormField
              label="End date"
              type="date"
              min={startDate || undefined}
              error={errors.endDate?.message}
              {...register("endDate")}
            />
          </div>
          <div className="flex flex-col gap-2">
            <FormField
              label="Amount per child"
              inputMode="decimal"
              autoComplete="off"
              placeholder="40,00"
              error={errors.amountPerChild?.message}
              {...register("amountPerChild")}
            />
            <p className="text-xs text-muted-foreground">
              Every parent will see this amount as owed for their child.
            </p>
          </div>
          {errors.root && (
            <p role="alert" className="text-sm text-destructive">
              {errors.root.message}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              asChild
              type="button"
              variant="outline"
              disabled={isSubmitting}
              className="px-4"
            >
              <Link href={returnPath}>Cancel</Link>
            </Button>
            <Button type="submit" disabled={isSubmitting} className="px-4">
              <CheckIcon />
              {fundraiser ? "Save changes" : "Create fundraiser"}
            </Button>
          </div>
        </form>
      </Card>
      <FundraiserSummary
        className={className}
        childrenCount={childrenCount}
        amountPerChild={parseAmountToCoins(amount)}
        startDate={startDate}
        endDate={endDate}
      />
    </div>
  );
}

function DescriptionField({
  error,
  ...props
}: React.ComponentProps<typeof Textarea> & { error?: string }) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="leading-5">
        Description
      </Label>
      <Textarea
        id={id}
        rows={4}
        autoComplete="off"
        placeholder="What the money is for"
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className="px-3 shadow-none"
        {...props}
      />
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
