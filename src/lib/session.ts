import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { RolGlobal } from "@/generated/prisma/client";

const secretKey = process.env.AUTH_SECRET || "clave-desarrollo-grupo-scout-2026";
const encodedKey = new TextEncoder().encode(secretKey);

export type DatosSesion = {
  usuarioId: string;
  email: string;
  nombreCompleto: string;
  rolGlobal: RolGlobal;
  familiaId?: string | null;
  ramasAsignadasIds?: string[];
};

const COOKIE_NAME = "scout_session";

export async function crearSesion(datos: DatosSesion) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 días

  const token = await new SignJWT(datos as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(encodedKey);

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    sameSite: "lax",
    path: "/",
  });
}

export async function obtenerSesion(): Promise<DatosSesion | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, encodedKey, {
      algorithms: ["HS256"],
    });
    return payload as unknown as DatosSesion;
  } catch {
    return null;
  }
}

export async function cerrarSesion() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}