import { ResetPasswordContent } from "./_components/reset-password-content";

export default async function ResetPasswordPage({
    searchParams,
}: {
    searchParams: Promise<{ token?: string; error?: string }>;
}) {
    const { token, error } = await searchParams;

    return <ResetPasswordContent token={token} error={error} />;
}
