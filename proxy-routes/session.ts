import { NextRequest } from "next/server";
import { auth } from "@/app/lib/auth";

type ProxySession = Awaited<ReturnType<typeof auth.api.getSession>>;

export async function getProxySession(request: NextRequest): Promise<ProxySession> {
    return auth.api.getSession({
        headers: request.headers,
    });
}

export function getAuthenticatedRedirectPath(session: NonNullable<ProxySession>) {
    return session.session.activeOrganizationId ? "/home" : "/setup";
}
