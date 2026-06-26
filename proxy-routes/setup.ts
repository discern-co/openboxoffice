import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedRedirectPath, getProxySession } from "./session";

export async function setupProxy(request: NextRequest) {
    const session = await getProxySession(request);

    if (!session) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    if (session.session.activeOrganizationId) {
        return NextResponse.redirect(new URL(getAuthenticatedRedirectPath(session), request.url));
    }

    return NextResponse.next();
}
