import { headers } from "next/headers";
import { notFound } from "next/navigation";

import { auth } from "@/app/lib/auth";
import { isReservedSlug } from "@/proxy-routes/reserved-slugs";

export default async function OrganizationIndexPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;

    if (isReservedSlug(slug)) {
        notFound();
    }

    const session = await auth.api.getSession({ headers: await headers() });
    const name = session?.user.name ?? "there";

    return (
        <div className="flex flex-1 p-6">
            <h1>Hey, {name}</h1>
        </div>
    );
}
