import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secretKey = process.env.AUTH_SECRET || "clave-desarrollo-grupo-scout-2026";
const encodedKey = new TextEncoder().encode(secretKey);

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Ignorar archivos estáticos e internos de Next.js
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const token = req.cookies.get("scout_session")?.value;
  let rol: string | null = null;

  if (token) {
    try {
      const { payload } = await jwtVerify(token, encodedKey, {
        algorithms: ["HS256"],
      });
      rol = String(payload.rolGlobal ?? "");
    } catch {
      rol = null;
    }
  }

  // 1. Si no está autenticado y no está en /login -> enviar a /login
  if (!rol && pathname !== "/login") {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // 2. Si ya está autenticado y entra a /login -> enviar a su pantalla principal
  if (rol && pathname === "/login") {
    const destino =
      rol === "FAMILIA"
        ? "/familia"
        : rol === "TESORERIA"
          ? "/tesoreria"
          : rol === "DIRIGENTE"
            ? "/rama"
            : "/";
    return NextResponse.redirect(new URL(destino, req.url));
  }

  // 3. Control estricto de rutas por rol (RBAC)
  if (rol === "FAMILIA" && !pathname.startsWith("/familia")) {
    return NextResponse.redirect(new URL("/familia", req.url));
  }

  if (rol === "TESORERIA" && !pathname.startsWith("/tesoreria")) {
    return NextResponse.redirect(new URL("/tesoreria", req.url));
  }

  if (rol === "DIRIGENTE" && !pathname.startsWith("/rama")) {
    return NextResponse.redirect(new URL("/rama", req.url));
  }

  if (rol === "INTENDENCIA" && !pathname.startsWith("/intendencia")) {
    return NextResponse.redirect(new URL("/intendencia", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};