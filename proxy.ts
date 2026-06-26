import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
<<<<<<< Updated upstream
import {
    redirectAuthenticatedUsersFromAuthPage,
    redirectInvalidOrganizationAccess,
    redirectSelfHostedRoot,
    redirectUnauthenticatedOrUnassignedHomeAccess,
    redirectUsersWithActiveOrganizationFromSetup,
} from "@/lib/proxy/handlers";

const isHosted = process.env.HOSTED === "true";
const authEntryPaths = new Set(["/login", "/signup"]);
=======
import type { ReadonlyHeaders } from "next/dist/server/web/spec-extension/adapters/headers";
import * as proxyRoutes from "@/proxy-routes";
import { isReservedSlug } from "@/proxy-routes/reserved-slugs";
import { auth } from "@/app/lib/auth";
import db from "@/app/lib/db";
import { organization, member } from "@/db/schema/auth";
import { eq, and } from "drizzle-orm";
import { deployment } from "@/app/lib/deployment";
>>>>>>> Stashed changes

function getOrganizationSlug(pathname: string) {
    return pathname.match(/^\/org\/([^/]+)(\/|$)/)?.[1] ?? null;
}

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const organizationSlug = getOrganizationSlug(pathname);

<<<<<<< Updated upstream
    if (pathname === "/") {
        return isHosted ? NextResponse.next() : redirectSelfHostedRoot(request);
=======
    switch (pathname) {
        case "/":
            if (!deployment.isHosted) {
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
>>>>>>> Stashed changes
    }

    if (authEntryPaths.has(pathname)) {
        return redirectAuthenticatedUsersFromAuthPage(request);
    }

    if (pathname === "/setup") {
        return redirectUsersWithActiveOrganizationFromSetup(request);
    }

    if (pathname === "/home") {
        return redirectUnauthenticatedOrUnassignedHomeAccess(request);
    }

    if (organizationSlug) {
        return redirectInvalidOrganizationAccess(request, organizationSlug);
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/", "/login", "/signup", "/home", "/setup", "/org/:slug*"],
};
