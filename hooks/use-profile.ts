import { useUser } from "@/contexts/userContext";
import type { PersonalDataForm } from "@/types/user/forms";

export function useProfile() {
  const { protectedFetch, setUser } = useUser();

  const request = async (path: string, init: RequestInit) => {
    const res = await protectedFetch(path, init);
    if (res.status === 401) {
      setUser(null);
    }
    if (!res.ok) {
      throw res;
    }
    return res;
  };

  const updatePersonalData = async (form: PersonalDataForm) => {
    const res = await request("/api/user/me", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setUser(await res.json());
  };

  return { updatePersonalData };
}
