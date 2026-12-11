import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Utwórz konto · SchoolMoney",
};

export default function SignupPage() {
  return (
    <AuthCard
      title="Utwórz konto"
      description="Jedno konto wystarczy dla wszystkich Twoich dzieci i klas."
      footer={{
        text: "Masz już konto?",
        linkText: "Zaloguj się",
        href: "/login",
      }}
    >
      <SignupForm />
    </AuthCard>
  );
}
