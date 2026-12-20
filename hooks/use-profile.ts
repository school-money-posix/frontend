import { useUser } from "@/contexts/userContext";
import { useRequest } from "@/hooks/use-request";
import type {
  ChangePasswordForm,
  PayoutAccountForm,
  PersonalDataForm,
} from "@/types/user/forms";

export function useProfile() {
  const { setUser } = useUser();
  const request = useRequest();

  const reloadUser = async () => {
    const res = await request("GET", "/user/me");
    setUser(await res.json());
  };

  const updatePersonalData = async (form: PersonalDataForm) => {
    const res = await request("PUT", "/user/me", form);
    setUser(await res.json());
  };

  const uploadAvatar = async (file: File) => {
    const res = await request("POST", "/user/me/avatar/upload-url", {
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
    await request("POST", "/user/me/avatar/uploaded");
    await reloadUser();
  };

  const deleteAvatar = async () => {
    await request("DELETE", "/user/me/avatar");
    await reloadUser();
  };

  const updatePayoutAccount = async (form: PayoutAccountForm) => {
    const res = await request("PUT", "/user/me/payout-account", form);
    setUser(await res.json());
  };

  const changePassword = async ({
    currentPassword,
    newPassword,
  }: ChangePasswordForm) => {
    await request("PUT", "/user/me/password", { currentPassword, newPassword });
  };

  return {
    updatePersonalData,
    uploadAvatar,
    deleteAvatar,
    updatePayoutAccount,
    changePassword,
  };
}
