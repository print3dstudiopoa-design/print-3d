import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESSAO, lerToken } from "@/lib/sessao-token";

const PUBLICAS = ["/login", "/api/auth/login"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLICAS.includes(pathname)) {
    return NextResponse.next();
  }

  const id = await lerToken(request.cookies.get(COOKIE_SESSAO)?.value);

  if (id) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { success: false, error: "Não autenticado." },
      { status: 401 }
    );
  }

  const url = new URL("/login", request.url);

  if (pathname !== "/") {
    url.searchParams.set("voltar", pathname);
  }

  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|branding/|.*\\.(?:png|jpg|jpeg|svg|webp|ico)$).*)",
  ],
};