import * as z from "zod";

export type AvatarChange = { file: File; previewUrl: string } | null;

export const avatarTypes = ["image/jpeg", "image/png"];

const MAX_AVATAR_BYTES = 1024 * 1024;

export const avatarSchema = z
  .file()
  .mime(avatarTypes, "Choose a JPG or PNG file")
  .max(MAX_AVATAR_BYTES, "Photo must be at most 1 MB");
