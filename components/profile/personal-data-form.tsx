"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { AvatarUpload } from "@/components/avatar-upload";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/hooks/use-profile";
import type { AvatarChange } from "@/types/avatar/forms";
import type { User } from "@/types/user";
import {
  personalDataSchema,
  type PersonalDataForm as PersonalDataValues,
} from "@/types/user/forms";

export function PersonalDataForm({ user }: { user: User }) {
  const { updatePersonalData, uploadAvatar, deleteAvatar } = useProfile();
  const [avatar, setAvatar] = useState<AvatarChange>();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(personalDataSchema),
    values: {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    },
  });

  const changeAvatar = (change?: AvatarChange) => {
    if (avatar) {
      URL.revokeObjectURL(avatar.previewUrl);
    }
    setAvatar(change);
  };

  const saveAvatar = async () => {
    if (avatar) {
      await uploadAvatar(avatar.file);
    }
    if (avatar === null) {
      await deleteAvatar();
    }
    changeAvatar();
  };

  const onSubmit = async (values: PersonalDataValues) => {
    try {
      await updatePersonalData(values);
    } catch (error) {
      if (error instanceof Response && error.status === 409) {
        setError(
          "email",
          { message: "This email is already taken" },
          { shouldFocus: true },
        );
        return;
      }
      setError("root", { message: "Something went wrong. Please try again." });
      return;
    }
    try {
      await saveAvatar();
      toast.success("Personal details saved");
    } catch {
      setError("root", {
        message: "Your details were saved, but the photo was not. Please try again.",
      });
    }
  };

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <AvatarUpload
        person={user}
        avatar={avatar}
        disabled={isSubmitting}
        onChange={changeAvatar}
      />
      <div className="flex gap-4">
        <FormField
          label="First name"
          autoComplete="given-name"
          error={errors.firstName?.message}
          {...register("firstName")}
        />
        <FormField
          label="Last name"
          autoComplete="family-name"
          error={errors.lastName?.message}
          {...register("lastName")}
        />
      </div>
      <FormField
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      {errors.root && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting} className="self-end px-4">
        Save changes
      </Button>
    </form>
  );
}
