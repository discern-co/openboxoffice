"use client";

import Link from "next/link";
import { useState } from "react";
import { CircleCheck, MailCheck } from "lucide-react";
import { AuthCard } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { ForgotPasswordForm } from "./forgot-password-form";
import { ResetPasswordForm } from "./reset-password-form";

export function ResetPasswordContent({
    token,
    error,
}: {
    token?: string;
    error?: string;
}) {
    const [requestSubmitted, setRequestSubmitted] = useState(false);
    const isResetAttempt = Boolean(token || error);

    if (isResetAttempt && requestSubmitted) {
        return (
            <AuthCard title="Password updated">
                <div className="flex flex-col items-center gap-4 text-center text-sm text-muted-foreground">
                    <CircleCheck className="h-8 w-8 text-green-600" />
                    <p>Your password has been updated, and you can now sign in with your new password.</p>
                    <Button asChild className="w-full">
                        <Link href="/login">Continue to sign in</Link>
                    </Button>
                </div>
            </AuthCard>
        );
    } else if (requestSubmitted) {
        return (
            <AuthCard title="Check your email">
                <div className="flex flex-col items-center gap-4 text-center text-sm text-muted-foreground">
                    <MailCheck className="h-8 w-8 text-green-600" />
                    <p>
                        If an account exists, we sent a password reset link to that email address.
                    </p>
                    <Button asChild className="w-full">
                        <Link href="/login">Back to sign in</Link>
                    </Button>
                </div>
            </AuthCard>
        );
    }

    return (
        <AuthCard
            title={isResetAttempt ? "Choose a new password" : "Reset your password"}
            description={
                isResetAttempt
                    ? "Set a new password for OpenBoxOffice."
                    : "We will email you a link to choose a new password."
            }
            footer={
                <p className="text-sm text-muted-foreground text-center">
                    {isResetAttempt ? (
                        <>
                            Need a new link?{" "}
                            <Link
                                href="/reset-password"
                                className="text-foreground font-medium hover:text-primary transition-colors"
                            >
                                Request reset email
                            </Link>
                        </>
                    ) : (
                        <>
                            Already have an account?{" "}
                            <Link
                                href="/login"
                                className="text-foreground font-medium hover:text-primary transition-colors"
                            >
                                Sign in
                            </Link>
                        </>
                    )}
                </p>
            }
        >
            {isResetAttempt ? (
                <ResetPasswordForm
                    token={token}
                    error={error}
                    onSubmitted={() => setRequestSubmitted(true)}
                />
            ) : (
                <ForgotPasswordForm onSubmitted={() => setRequestSubmitted(true)} />
            )}
        </AuthCard>
    );
}
