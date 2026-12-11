import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Create account · SchoolMoney",
};

export default function SignupPage() {
  return (
    <AuthCard
      title="Create account"
      description="One account is enough for all your children and classes."
      footer={{
        text: "Already have an account?",
        linkText: "Log in",
        href: "/login",
      }}
    >
      <SignupForm />
    </AuthCard>
  );
}
