import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { ReadonlyHeaders } from "next/dist/server/web/spec-extension/adapters/headers";
import * as proxyRoutes from "@/proxy-routes";
import { isReservedSlug } from "@/proxy-routes/reserved-slugs";
import { auth } from "@/app/lib/auth";
import db from "@/app/lib/db";
import { organization, member } from "@/db/schema/auth";
import { eq, and } from "drizzle-orm";

const isHosted = process.env.HOSTED === "true";

export async function checkOrganizationAccess(slug: string, headers: ReadonlyHeaders) {
    const session = await auth.api.getSession({ headers });

    // Not signed in
    if (!session) {
        return false;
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

    // Not a member of this organization
    if (!orgMember) {
        return false;
    }

    return true;
}

export async function proxy(request: NextRequest) {
    const pathname = request.nextUrl.pathname;

    switch (pathname) {
        case "/":
            if (!isHosted) {
                return proxyRoutes.rootProxy(request);
            }

            return NextResponse.next();
        case "/login":
        case "/signup":
            return proxyRoutes.authProxy(request);
        case "/home":
            return proxyRoutes.homeProxy(request);
        case "/setup":
            return proxyRoutes.setupProxy(request);
        default: {
            // Handle /org/[slug]/... routes - check auth and org membership
            const slugMatch = pathname.match(/^\/org\/([^\/]+)(\/|$)/);
            if (slugMatch && !isReservedSlug(slugMatch[1])) {
                return await proxyRoutes.organizationProxy(request, slugMatch[1]);
            }
            return NextResponse.next();
        }
    }
}

export const config = {
    matcher: ["/", "/login", "/signup", "/home", "/setup", "/org/:slug*"],
};
