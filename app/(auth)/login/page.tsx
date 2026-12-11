import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Zaloguj się · SchoolMoney",
};

export default function LoginPage() {
  return (
    <AuthCard
      title="Zaloguj się"
      description="Wpisz e-mail i hasło, aby przejść do swoich klas i zbiórek."
      footer={{
        text: "Nie masz konta?",
        linkText: "Zarejestruj się",
        href: "/signup",
      }}
    >
      <LoginForm />
    </AuthCard>
  );
}
