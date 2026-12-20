import Link from "next/link";
import { logoutAction } from "@/actions/auth";

type SeccionActiva = "JEFATURA" | "RAMA" | "TESORERIA" | "USUARIOS" | "INTENDENCIA" | "CAMPAMENTOS";

export function NavbarStaff({
  titulo,
  subtitulo,
  activa,
}: {
  titulo: string;
  subtitulo: string;
  activa: SeccionActiva;
}) {
  const linkClass = (seccion: SeccionActiva) =>
    `rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
      activa === seccion
        ? "bg-emerald-700 text-white"
        : "border border-slate-200 text-slate-700 hover:bg-slate-100"
    }`;

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-extrabold text-lg">
            ⚜
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              {titulo}
            </h1>
            <p className="text-xs text-slate-500">{subtitulo}</p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-2">
          <Link href="/" className={linkClass("JEFATURA")}>
            Jefatura
          </Link>
          <Link href="/rama" className={linkClass("RAMA")}>
            Asistencia
          </Link>
          <Link href="/tesoreria" className={linkClass("TESORERIA")}>
            Tesorería
          </Link>
          <Link href="/usuarios" className={linkClass("USUARIOS")}>
            Equipo
          </Link>
          <Link href="/intendencia" className={linkClass("INTENDENCIA")}>
            Intendencia
          </Link>
          <Link href="/campamentos" className={linkClass("CAMPAMENTOS")}>
            Campamentos
          </Link>
          <form action={logoutAction} className="ml-1 pl-2 border-l border-slate-200">
            <button
              type="submit"
              className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 transition cursor-pointer"
            >
              Cerrar sesión
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}