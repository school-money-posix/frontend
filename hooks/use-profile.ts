import { useUser } from "@/contexts/userContext";
import { useAvatar } from "@/hooks/use-avatar";
import { useRequest } from "@/hooks/use-request";
import type {
  ChangePasswordForm,
  ExternalAccountForm,
  PersonalDataForm,
} from "@/types/user/forms";

export function useProfile() {
  const { setUser } = useUser();
  const request = useRequest();
  const avatar = useAvatar();

  const reloadUser = async () => {
    const res = await request("GET", "/user/me");
    setUser(await res.json());
  };

  const updatePersonalData = async (form: PersonalDataForm) => {
    const res = await request("PUT", "/user/me", form);
    setUser(await res.json());
  };

  const uploadAvatar = async (file: File) => {
    await avatar.upload("/user/me", file);
    await reloadUser();
  };

  const deleteAvatar = async () => {
    await avatar.remove("/user/me");
    await reloadUser();
  };

  const updateExternalAccount = async (form: ExternalAccountForm) => {
    const res = await request("PUT", "/user/me/external-account", form);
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
    updateExternalAccount,
    changePassword,
  };
}
