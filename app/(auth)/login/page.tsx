import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Log in · SchoolMoney",
};

export default function LoginPage() {
  return (
    <AuthCard
      title="Log in"
      description="Enter your email and password to get to your classes and fundraisers."
      footer={{
        text: "Don't have an account?",
        linkText: "Sign up",
        href: "/signup",
      }}
    >
      <LoginForm />
    </AuthCard>
  );
}
