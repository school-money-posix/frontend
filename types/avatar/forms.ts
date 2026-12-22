import * as z from "zod";

export type AvatarChange = { file: File; previewUrl: string } | null;

export const avatarTypes = ["image/jpeg", "image/png"];

const MAX_AVATAR_BYTES = 1024 * 1024;

function createImageSchema(name: string) {
  return z
    .file()
    .mime(avatarTypes, "Choose a JPG or PNG file")
    .max(MAX_AVATAR_BYTES, `${name} must be at most 1 MB`);
}

export const avatarSchema = createImageSchema("Photo");

export const logoSchema = createImageSchema("Logo");
