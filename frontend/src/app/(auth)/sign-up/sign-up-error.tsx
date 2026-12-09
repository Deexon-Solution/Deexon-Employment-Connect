"use client";

import Link from "next/link";

export function SignUpError({ duplicate, message }: { duplicate: boolean; message: string }) {
  if (duplicate) {
    return (
      <p className="text-sm text-danger" role="alert">
        An account with this email already exists.{" "}
        <Link href="/sign-in" className="underline">
          Sign in instead.
        </Link>
      </p>
    );
  }
  if (!message) {
    return null;
  }
  return (
    <p className="text-sm text-danger" role="alert">
      {message}
    </p>
  );
}
