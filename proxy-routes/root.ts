import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedRedirectPath, getProxySession } from "./session";

export async function rootProxy(request: NextRequest) {
  const session = await getProxySession(request);

  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // side tangent: i'm more of a /home kinda guy than a /dashboard kinda guy
  // note that we NEVER .next() the request, "/" should never be accessible to the user
  // *THE ABOVE ONLY APPLIES IN self-hosted MODE!!!!!!!! (BIG EXCLAMATION POINT!!!)
  // (in hosted mode, proxy.ts lets "/" fall through to the marketing site)
  return NextResponse.redirect(
    new URL(getAuthenticatedRedirectPath(session), request.url),
  );
}
