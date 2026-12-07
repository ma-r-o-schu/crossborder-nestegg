import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

// Everything an advisor can reach — the static Beratersicht page, the advisor
// dashboard, and the two API routes that read case data — requires a signed-in
// session. Unauthenticated requests are redirected to /login (the API routes
// get a 401 instead, since the static page's own fetch calls expect that).
const PROTECTED_PAGES = ["/berater.html", "/advisor"];
const PROTECTED_APIS = ["/api/open-case", "/api/cases-list"];

export async function middleware(request: NextRequest) {
  const { response, user } = await updateSession(request);
  const path = request.nextUrl.pathname;

  const isProtectedPage = PROTECTED_PAGES.some((p) => path === p || path.startsWith(p + "/"));
  const isProtectedApi = PROTECTED_APIS.some((p) => path === p);

  if (!user && isProtectedApi) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  if (!user && isProtectedPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/berater.html", "/advisor/:path*", "/api/open-case", "/api/cases-list"],
};
