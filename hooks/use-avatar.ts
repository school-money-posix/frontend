import { useRequest } from "@/hooks/use-request";

type ImageKind = "avatar" | "logo";

export function useAvatar() {
  const request = useRequest();

  const upload = async (
    ownerPath: string,
    file: File,
    kind: ImageKind = "avatar",
  ) => {
    const res = await request("POST", `${ownerPath}/${kind}/upload-url`, {
      contentType: file.type,
      size: file.size,
    });
    const { uploadUrl } = await res.json();
    const uploaded = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });
    if (!uploaded.ok) {
      throw uploaded;
    }
    await request("POST", `${ownerPath}/${kind}/uploaded`);
  };

  const remove = async (ownerPath: string, kind: ImageKind = "avatar") => {
    await request("DELETE", `${ownerPath}/${kind}`);
  };

  return { upload, remove };
}
