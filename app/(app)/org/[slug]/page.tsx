import { headers } from "next/headers";

import { auth } from "@/app/lib/auth";

export default async function OrganizationIndexPage({
}: {
    params: Promise<{ slug: string }>;
}) {
    const session = await auth.api.getSession({ headers: await headers() });
    const name = session?.user.name ?? "there";

    return (
        <div className="flex flex-1 p-6">
            <h1>Hey, {name}</h1>
        </div>
    );
}
