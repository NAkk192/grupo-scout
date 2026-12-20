import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { NavbarStaff } from "@/components/NavbarStaff";
import {
  crearUsuarioEquipo,
  cambiarEstadoUsuario,
  quitarAsignacionRama,
} from "@/actions/usuarios";

async function ContenidoUsuarios() {
  const [usuarios, ramas] = await Promise.all([
    prisma.usuario.findMany({
      where: { rolGlobal: { not: "FAMILIA" } },
      orderBy: [{ rolGlobal: "asc" }, { nombreCompleto: "asc" }],
      include: {
        asignacionesDirigente: {
          where: { activa: true },
          include: { rama: true },
        },
      },
    }),
    prisma.rama.findMany({ orderBy: { edadMin: "asc" } }),
  ]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Formulario de Alta de Dirigente / Staff */}
      <form
        action={crearUsuarioEquipo}
        className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
      >
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Alta de Dirigente o Rol de Grupo
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            El usuario podrá ingresar desde /login usando su correo electrónico.
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Nombre Completo *
            </label>
            <input
              name="nombreCompleto"
              required
              placeholder="Ej: Martín Pérez"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Correo Electrónico *
            </label>
            <input
              type="email"
              name="email"
              required
              placeholder="Ej: martin@gruposcout.org"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Teléfono
              </label>
              <input
                name="telefono"
                placeholder="Ej: 2664-550000"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Rol en el Sistema *
              </label>
              <select
                name="rolGlobal"
                defaultValue="DIRIGENTE"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
              >
                <option value="DIRIGENTE">Dirigente de Rama</option>
                <option value="JEFATURA">Jefatura (Admin)</option>
                <option value="TESORERIA">Tesorería</option>
                <option value="INTENDENCIA">Intendencia</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Rama (si es Dirigente)
              </label>
              <select
                name="ramaId"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
              >
                <option value="">Sin asignar</option>
                {ramas.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Cargo en la Rama
              </label>
              <input
                name="cargo"
                defaultValue="Educador"
                placeholder="Jefe de Rama, Subjefe..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition cursor-pointer"
        >
          Guardar Usuario / Asignación
        </button>
      </form>

      {/* Listado del Equipo Adulto */}
      <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Equipo Adulto del Grupo ({usuarios.length})
          </h2>
          <p className="text-xs text-slate-500">
            Administrá los accesos de Jefatura, Dirigentes, Tesorería e Intendencia
          </p>
        </div>

        <div className="space-y-3">
          {usuarios.map((u) => (
            <div
              key={u.id}
              className={`rounded-xl border p-4 space-y-2.5 ${
                u.activo ? "border-slate-200 bg-white" : "border-slate-200 bg-slate-50 opacity-70"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 text-sm">{u.nombreCompleto}</h3>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                      {u.rolGlobal}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {u.email}
                    {u.telefono ? ` · ${u.telefono}` : ""}
                  </p>
                </div>

                {u.email !== "jefatura@gruposcout.org" && (
                  <form
                    action={async () => {
                      "use server";
                      await cambiarEstadoUsuario(u.id, !u.activo);
                    }}
                  >
                    <button
                      type="submit"
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                        u.activo
                          ? "bg-emerald-100 text-emerald-800 hover:bg-rose-100 hover:text-rose-800"
                          : "bg-slate-200 text-slate-700 hover:bg-emerald-100 hover:text-emerald-800"
                      }`}
                    >
                      {u.activo ? "✓ Activo (Desactivar)" : "Inactivo (Reactivar)"}
                    </button>
                  </form>
                )}
              </div>

              {u.asignacionesDirigente.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {u.asignacionesDirigente.map((asig) => (
                    <div
                      key={asig.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: asig.rama.colorHex }}
                      />
                      <span>
                        <strong>{asig.rama.nombre}</strong> — {asig.cargo}
                      </span>
                      <form
                        action={async () => {
                          "use server";
                          await quitarAsignacionRama(asig.id);
                        }}
                      >
                        <button
                          type="submit"
                          title="Quitar asignación"
                          className="ml-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          ×
                        </button>
                      </form>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function UsuariosPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <NavbarStaff
        titulo="Equipo Adulto y Dirigentes"
        subtitulo="Gestión de roles y asignación de ramas"
        activa="USUARIOS"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Cargando equipo adulto...
            </div>
          }
        >
          <ContenidoUsuarios />
        </Suspense>
      </div>
    </main>
  );
}