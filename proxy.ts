import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
    redirectAuthenticatedUsersFromAuthPage,
    redirectInvalidOrganizationAccess,
    redirectSelfHostedRoot,
    redirectUsersWithActiveOrganizationFromSetup,
    redirectUsersWithoutActiveOrganizationToSetup,
} from "@/lib/proxy/handlers";

const isHosted = process.env.HOSTED === "true";
const authEntryPaths = new Set(["/login", "/signup"]);

function getOrganizationSlug(pathname: string) {
    return pathname.match(/^\/org\/([^/]+)(\/|$)/)?.[1] ?? null;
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
