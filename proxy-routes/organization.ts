import { NextRequest, NextResponse } from "next/server";
import { getProxySession } from "./session";
import db from "@/app/lib/db";
import { organization, member } from "@/db/schema/auth";
import { eq, and } from "drizzle-orm";

export async function organizationProxy(request: NextRequest, slug: string) {
    const session = await getProxySession(request);

    // Not signed in - redirect to login
    if (!session) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    // Check if user is a member of the organization with this slug
    const [orgMember] = await db
        .select({ memberId: member.id })
        .from(member)
        .innerJoin(organization, eq(member.organizationId, organization.id))
        .where(
            and(
                eq(organization.slug, slug),
                eq(member.userId, session.user.id)
            )
        )
        .limit(1);

    // Not a member of this organization - redirect to login
    if (!orgMember) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    return NextResponse.next();
}
