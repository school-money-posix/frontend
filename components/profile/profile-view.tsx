"use client";

import { PasswordForm } from "@/components/profile/password-form";
import { ExternalAccountForm } from "@/components/profile/external-account-form";
import { PersonalDataForm } from "@/components/profile/personal-data-form";
import { ProfileCard } from "@/components/profile/profile-card";
import { useUser } from "@/contexts/userContext";

export function ProfileView() {
  const { user } = useUser();

  if (!user) {
    return null;
  }

  return (
    <main className="flex flex-1 flex-col gap-6 p-4 md:px-10 md:py-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Profile</h1>
        <p className="text-sm text-muted-foreground">
          Manage your details, external account and password.
        </p>
      </header>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <ProfileCard
          title="Personal details"
          description="Parents from your children's classes can see these details."
        >
          <PersonalDataForm user={user} />
        </ProfileCard>
        <div className="flex flex-col gap-6">
          <ProfileCard
            title="External account"
            description="External transfers from your wallet go to this account."
          >
            <ExternalAccountForm user={user} />
          </ProfileCard>
          <ProfileCard title="Change password">
            <PasswordForm />
          </ProfileCard>
        </div>
      </div>
    </main>
  );
}
