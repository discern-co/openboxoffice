import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { auth } from "@/app/lib/auth";
import db from "@/app/lib/db";
import { member, organization } from "@/db/schema/auth";

const HOME_PATH = "/home";
const LOGIN_PATH = "/login";
const SETUP_PATH = "/setup";

type ProxySession = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;

async function canAccessActiveOrganization({
    activeOrganizationId,
    userId,
}: {
    activeOrganizationId: string;
    userId: string;
}) {
    const [activeOrganization] = await db
        .select({ id: organization.id, slug: organization.slug })
        .from(organization)
        .innerJoin(member, eq(member.organizationId, organization.id))
        .where(
            and(
                eq(organization.id, activeOrganizationId),
                eq(member.userId, userId),
            ),
        )
        .limit(1);

    return activeOrganization ?? null;
}

async function getFirstAccessibleOrganization(userId: string) {
    const [firstOrganization] = await db
        .select({ id: organization.id, slug: organization.slug })
        .from(member)
        .innerJoin(organization, eq(member.organizationId, organization.id))
        .where(eq(member.userId, userId))
        .orderBy(asc(organization.name))
        .limit(1);

    return firstOrganization ?? null;
}

async function canAccessOrganizationSlug({
    slug,
    userId,
}: {
    slug: string;
    userId: string;
}) {
    const [organizationMembership] = await db
        .select({ id: organization.id })
        .from(organization)
        .innerJoin(member, eq(member.organizationId, organization.id))
        .where(and(eq(organization.slug, slug), eq(member.userId, userId)))
        .limit(1);

    return Boolean(organizationMembership);
}

async function getAuthenticatedRedirectPath(session: ProxySession) {
    const activeOrganizationId = session.session.activeOrganizationId;

    if (activeOrganizationId) {
        const activeOrganization = await canAccessActiveOrganization({
            activeOrganizationId,
            userId: session.user.id,
        });

        if (activeOrganization) {
            return HOME_PATH;
        }
    }

    const firstOrganization = await getFirstAccessibleOrganization(session.user.id);

    return firstOrganization ? `/org/${firstOrganization.slug}` : SETUP_PATH;
}

export async function redirectSelfHostedRoot(request: NextRequest) {
    const session = await auth.api.getSession({ headers: request.headers });

    if (!session) {
        return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
    }

    const destination = await getAuthenticatedRedirectPath(session);
    return NextResponse.redirect(new URL(destination, request.url));
}

export async function redirectAuthenticatedUsersFromAuthPage(request: NextRequest) {
    const session = await auth.api.getSession({ headers: request.headers });

    if (!session) {
        return NextResponse.next();
    }

    const destination = await getAuthenticatedRedirectPath(session);
    return NextResponse.redirect(new URL(destination, request.url));
}

export async function redirectUsersWithActiveOrganizationFromSetup(request: NextRequest) {
    const session = await auth.api.getSession({ headers: request.headers });

    if (!session) {
        return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
    }

    const destination = await getAuthenticatedRedirectPath(session);

    if (destination !== SETUP_PATH) {
        return NextResponse.redirect(new URL(destination, request.url));
    }

    return NextResponse.next();
}

export async function redirectUnauthenticatedOrUnassignedHomeAccess(
    request: NextRequest,
) {
    const session = await auth.api.getSession({ headers: request.headers });

    if (!session) {
        return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
    }

    const destination = await getAuthenticatedRedirectPath(session);

    if (destination === SETUP_PATH) {
        return NextResponse.redirect(new URL(SETUP_PATH, request.url));
    }

    return destination === HOME_PATH
        ? NextResponse.next()
        : NextResponse.redirect(new URL(destination, request.url));
}

export async function redirectInvalidOrganizationAccess(
    request: NextRequest,
    slug: string,
) {
    const session = await auth.api.getSession({ headers: request.headers });

    if (!session) {
        return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
    }

    const canAccessOrganization = await canAccessOrganizationSlug({
        slug,
        userId: session.user.id,
    });

    if (!canAccessOrganization) {
        const destination = await getAuthenticatedRedirectPath(session);
        return NextResponse.redirect(new URL(destination, request.url));
    }

    return NextResponse.next();
}
