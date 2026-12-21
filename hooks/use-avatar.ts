import { useRequest } from "@/hooks/use-request";

export function useAvatar() {
  const request = useRequest();

  const upload = async (ownerPath: string, file: File) => {
    const res = await request("POST", `${ownerPath}/avatar/upload-url`, {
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
    await request("POST", `${ownerPath}/avatar/uploaded`);
  };

  const remove = async (ownerPath: string) => {
    await request("DELETE", `${ownerPath}/avatar`);
  };

  return { upload, remove };
}
