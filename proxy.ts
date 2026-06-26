import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
    redirectAuthenticatedUsersFromAuthPage,
    redirectInvalidOrganizationAccess,
    redirectSelfHostedRoot,
    redirectUsersWithActiveOrganizationFromSetup,
    redirectUsersWithoutActiveOrganizationToSetup,
} from "@/lib/proxy/handlers";
import { isReservedSlug } from "@/lib/proxy/reserved-slugs";

const isHosted = process.env.HOSTED === "true";
const authEntryPaths = new Set(["/login", "/signup"]);

function getOrganizationSlug(pathname: string) {
    const slugMatch = pathname.match(/^\/org\/([^/]+)(\/|$)/);
    const slug = slugMatch?.[1];

    if (!slug || isReservedSlug(slug)) {
        return null;
    }

    return slug;
}

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const organizationSlug = getOrganizationSlug(pathname);

    if (pathname === "/") {
        return isHosted ? NextResponse.next() : redirectSelfHostedRoot(request);
    }

    if (authEntryPaths.has(pathname)) {
        return redirectAuthenticatedUsersFromAuthPage(request);
    }

    if (pathname === "/setup") {
        return redirectUsersWithActiveOrganizationFromSetup(request);
    }

    if (pathname === "/home") {
        return redirectUsersWithoutActiveOrganizationToSetup(request);
    }

    if (organizationSlug) {
        return redirectInvalidOrganizationAccess(request, organizationSlug);
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/", "/login", "/signup", "/home", "/setup", "/org/:slug*"],
};
