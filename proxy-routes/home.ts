import { NextRequest, NextResponse } from "next/server";
import { getProxySession } from "./session";

export async function homeProxy(request: NextRequest) {
    const session = await getProxySession(request);

    if (!session) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    if (!session.session.activeOrganizationId) {
        return NextResponse.redirect(new URL("/setup", request.url));
    }

    return NextResponse.next();
}
