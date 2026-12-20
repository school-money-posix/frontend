"use client";

import { AvatarUpload } from "@/components/profile/avatar-upload";
import { PasswordForm } from "@/components/profile/password-form";
import { PayoutAccountForm } from "@/components/profile/payout-account-form";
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
          Manage your details, payout account and password.
        </p>
      </header>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <ProfileCard
          title="Personal details"
          description="Parents from your children's classes can see these details."
        >
          <AvatarUpload user={user} />
          <PersonalDataForm user={user} />
        </ProfileCard>
        <div className="flex flex-col gap-6">
          <ProfileCard
            title="Payout account"
            description="External transfers from your wallet go to this account."
          >
            <PayoutAccountForm user={user} />
          </ProfileCard>
          <ProfileCard title="Change password">
            <PasswordForm />
          </ProfileCard>
        </div>
      </div>
    </main>
  );
}
