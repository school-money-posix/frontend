import { ProfileCard } from "@/components/profile/profile-card";

export function ProfileView() {
  return (
    <main
      lang="pl"
      className="flex flex-1 flex-col gap-6 p-6 md:px-10 md:py-8"
    >
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Profil</h1>
        <p className="text-sm text-muted-foreground">
          Zarządzaj swoimi danymi, rachunkiem do wypłat i hasłem.
        </p>
      </header>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <ProfileCard
          title="Dane osobowe"
          description="Te dane widzą rodzice z klas Twoich dzieci."
        />
        <div className="flex flex-col gap-6">
          <ProfileCard
            title="Rachunek do wypłat"
            description="Na ten rachunek trafiają przelewy zewnętrzne z Twojego portfela."
          />
          <ProfileCard title="Zmiana hasła" />
        </div>
      </div>
    </main>
  );
}
