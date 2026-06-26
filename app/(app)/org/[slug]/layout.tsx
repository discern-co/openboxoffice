import { OrganizationShell } from "./_components/organization-shell";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isReservedSlug } from "@/proxy-routes/reserved-slugs";
import { notFound } from "next/navigation";
import { auth } from "@/app/lib/auth";
import db from "@/app/lib/db";
import { member, organization } from "@/db/schema/auth";
import { asc, eq } from "drizzle-orm";

export default async function OrganizationLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;

    if (isReservedSlug(slug)) {
        notFound();
    }

    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
        redirect("/login");
    }

    const organizations = await db
        .select({
            id: organization.id,
            name: organization.name,
            slug: organization.slug,
            logo: organization.logo,
        })
        .from(member)
        .innerJoin(organization, eq(member.organizationId, organization.id))
        .where(eq(member.userId, session.user.id))
        .orderBy(asc(organization.name));

    const activeOrganization = organizations.find((org) => org.slug === slug);
    if (!activeOrganization) {
        redirect("/login");
    }

    return (
        <OrganizationShell
            slug={slug}
            initialUser={{
                id: session.user.id,
                name: session.user.name,
                email: session.user.email,
                emailVerified: session.user.emailVerified,
                image: session.user.image,
            }}
            initialOrganizations={organizations}
            initialActiveOrganization={activeOrganization}
        >
            {children}
        </OrganizationShell>
    );
}
