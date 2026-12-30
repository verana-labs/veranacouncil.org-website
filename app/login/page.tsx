import type { Metadata } from "next";
import Link from "next/link";
import { PublicTop } from "@/app/components/PublicTop";
import { localPath } from "@/app/lib/local-path";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
}) {
  const callbackUrl = localPath((await searchParams).callbackUrl, "/account");
  const applying = callbackUrl.startsWith("/apply");
  const observing = callbackUrl.startsWith("/apply-observer");

  return (
    <PublicTop
      title="Sign in"
      lead={
        applying
          ? "Sign in to start your application."
          : "Your first sign-in creates an account. An account is not a seat."
      }
      limit={
        applying
          ? {
              title: "Signing in is not applying",
              text: (
                <>
                  The application is non-binding, and nothing is signed. Your first sign-in
                  creates an account.{" "}
                  <Link href={observing ? "/join#observers" : "/join"} className="link">
                    {observing ? "What Observers do" : "What a seat involves"}
                  </Link>
                </>
              ),
            }
          : undefined
      }
    >
      <div className="login-form">
        <LoginForm callbackUrl={callbackUrl} />
      </div>
    </PublicTop>
  );
}
