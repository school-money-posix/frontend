import { useUser } from "@/contexts/userContext";
import type {
  ChangePasswordForm,
  PayoutAccountForm,
  PersonalDataForm,
} from "@/types/user/forms";

export function useProfile() {
  const { protectedFetch, setUser } = useUser();

  const request = async (method: string, path: string, body?: object) => {
    const res = await protectedFetch(`/api/user/me${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.status === 401) {
      setUser(null);
    }
    if (!res.ok) {
      throw res;
    }
    return res;
  };

  const reloadUser = async () => {
    const res = await request("GET", "");
    setUser(await res.json());
  };

  const updatePersonalData = async (form: PersonalDataForm) => {
    const res = await request("PUT", "", form);
    setUser(await res.json());
  };

  const uploadAvatar = async (file: File) => {
    const res = await request("POST", "/avatar/upload-url", {
      contentType: file.type,
      size: file.size,
    });
    const { uploadUrl } = await res.json();
    const upload = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });
    if (!upload.ok) {
      throw upload;
    }
    await request("POST", "/avatar/uploaded");
    await reloadUser();
  };

  const deleteAvatar = async () => {
    await request("DELETE", "/avatar");
    await reloadUser();
  };

  const updatePayoutAccount = async (form: PayoutAccountForm) => {
    const res = await request("PUT", "/payout-account", form);
    setUser(await res.json());
  };

  const changePassword = async ({
    currentPassword,
    newPassword,
  }: ChangePasswordForm) => {
    await request("PUT", "/password", { currentPassword, newPassword });
  };

  return {
    updatePersonalData,
    uploadAvatar,
    deleteAvatar,
    updatePayoutAccount,
    changePassword,
  };
}
