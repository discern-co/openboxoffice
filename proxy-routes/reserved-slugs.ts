export const RESERVED_SLUGS = [
    "login",
    "signup",
    "home",
    "setup",
    "logout",
    "forgot-password",
    "reset-password",
    "api",
    "_next",
    "favicon.ico",
    "org",
] as const;

export function isReservedSlug(slug: string) {
    return (RESERVED_SLUGS as readonly string[]).includes(slug);
}
