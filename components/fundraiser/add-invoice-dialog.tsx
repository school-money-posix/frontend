"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckIcon,
  FileTextIcon,
  UploadSimpleIcon,
  XIcon,
} from "@phosphor-icons/react";
import { useId, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormField } from "@/components/form-field";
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
import { useRequest } from "@/hooks/use-request";
import { formatFileSize, uploadFile } from "@/lib/file";
import { FUNDRAISER_CHANGED } from "@/lib/fundraiser";
import {
  INVOICE_EXTENSIONS,
  invoiceSchema,
  type InvoiceForm,
} from "@/types/fundraiser/forms";

export function AddInvoiceDialog({
  fundraiserId,
  onChanged,
}: {
  fundraiserId: number;
  onChanged: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <UploadSimpleIcon />
          Add invoice
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base">Add invoice</DialogTitle>
          <DialogDescription>
            The invoice will be visible to all parents in the fundraiser.
          </DialogDescription>
        </DialogHeader>
        <InvoiceFormFields
          fundraiserId={fundraiserId}
          onChanged={onChanged}
          onClose={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function InvoiceFormFields({
  fundraiserId,
  onChanged,
  onClose,
}: {
  fundraiserId: number;
  onChanged: () => void;
  onClose: () => void;
}) {
  const request = useRequest();
  const {
    register,
    handleSubmit,
    control,
    setValue,
    resetField,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(invoiceSchema),
    defaultValues: { description: "", amount: "", date: "" },
  });

  const onSubmit = async ({ file, ...details }: InvoiceForm) => {
    const invoicesPath = `/fundraisers/${fundraiserId}/invoices`;
    try {
      const res = await request("POST", `${invoicesPath}/upload-url`, {
        contentType: file.type,
        size: file.size,
      });
      const { uploadId, uploadUrl } = await res.json();
      await uploadFile(uploadUrl, file);
      await request("POST", invoicesPath, { uploadId, ...details });
    } catch (error) {
      if (error instanceof Response && error.status === 409) {
        toast.error(FUNDRAISER_CHANGED);
        onClose();
        onChanged();
        return;
      }
      setError("root", { message: "Something went wrong. Please try again." });
      return;
    }
    toast.success("Invoice added");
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
      <Controller
        control={control}
        name="file"
        render={({ field, fieldState }) => (
          <FileField
            inputRef={field.ref}
            file={field.value}
            error={fieldState.error?.message}
            onChoose={(file) =>
              setValue("file", file, { shouldValidate: true })
            }
            onRemove={() => resetField("file")}
          />
        )}
      />
      <FormField
        label="Description"
        autoComplete="off"
        error={errors.description?.message}
        {...register("description")}
      />
      <div className="flex gap-4">
        <FormField
          label="Amount"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0,00"
          error={errors.amount?.message}
          {...register("amount")}
        />
        <FormField
          label="Invoice date"
          type="date"
          error={errors.date?.message}
          {...register("date")}
        />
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
          <CheckIcon />
          Add invoice
        </Button>
      </DialogFooter>
    </form>
  );
}

function FileField({
  inputRef,
  file,
  error,
  onChoose,
  onRemove,
}: {
  inputRef: React.Ref<HTMLInputElement>;
  file?: File;
  error?: string;
  onChoose: (file: File) => void;
  onRemove: () => void;
}) {
  const errorId = useId();

  const chooseFirst = (files: FileList | null) => {
    if (files?.[0]) {
      onChoose(files[0]);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    chooseFirst(event.target.files);
    event.target.value = "";
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    chooseFirst(event.dataTransfer.files);
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">File</span>
      <label
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
        className="relative flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-6 text-center hover:bg-muted/50 has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-aria-invalid:border-destructive"
      >
        <input
          ref={inputRef}
          type="file"
          accept={Object.keys(INVOICE_EXTENSIONS).join()}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          onChange={handleFileChange}
          className="sr-only"
        />
        <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <UploadSimpleIcon className="size-5" />
        </span>
        <span className="font-medium">
          Drag a file here or choose from disk
        </span>
        <span className="text-xs text-muted-foreground">
          PDF, JPG or PNG · max. 10 MB
        </span>
      </label>
      {file && (
        <div className="flex items-center gap-3 rounded-lg border p-3">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <FileTextIcon className="size-4" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="font-medium wrap-anywhere">{file.name}</span>
            <span className="text-xs text-muted-foreground">
              {formatFileSize(file.size)}
            </span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Remove file"
            className="text-muted-foreground"
            onClick={onRemove}
          >
            <XIcon />
          </Button>
        </div>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
