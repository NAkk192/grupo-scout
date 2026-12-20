import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { FormularioAltaFamilia } from "@/components/FormularioAltaFamilia";
import { cambiarEstadoAutorizacion } from "@/actions/familias";
import Link from "next/link";
import { NavbarStaff } from "@/components/NavbarStaff";

function calcularEdad(fechaNacimiento: Date) {
  const hoy = new Date();
  let edad = hoy.getFullYear() - fechaNacimiento.getFullYear();
  const m = hoy.getMonth() - fechaNacimiento.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < fechaNacimiento.getDate())) {
    edad--;
  }
  return edad;
}

function esDatoMedicoRelevante(valor?: string | null) {
  if (!valor) return false;
  const limpio = valor.trim().toLowerCase();
  return limpio !== "" && !["ninguna", "ninguno", "normal", "no", "-"].includes(limpio);
}

async function TableroGrupoContent() {
  const [ramas, beneficiarios, totalFamilias] = await Promise.all([
    prisma.rama.findMany({
      orderBy: { edadMin: "asc" },
      include: {
        pequenosGrupos: true,
        _count: { select: { beneficiarios: true } },
      },
    }),
    prisma.beneficiario.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        rama: true,
        pequenoGrupo: true,
        familia: { include: { tutores: true } },
        fichaMedica: true,
        autorizaciones: { where: { tipo: "ANUAL_INGRESO" }, take: 1 },
      },
    }),
    prisma.familia.count(),
  ]);

  return (
    <div className="space-y-8">
      {/* Tarjetas de las 5 Ramas */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Ramas del Grupo ({beneficiarios.length} beneficiarios · {totalFamilias} familias)
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {ramas.map((rama) => (
            <div
              key={rama.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col justify-between"
              style={{ borderTopWidth: "4px", borderTopColor: rama.colorHex }}
            >
              <div>
                <span className="text-xs font-medium text-slate-500">
                  {rama.edadMin} a {rama.edadMax} años
                </span>
                <h3 className="font-bold text-slate-900 text-sm mt-0.5 leading-snug">
                  {rama.nombre}
                </h3>
              </div>
              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-slate-900">
                  {rama._count.beneficiarios}
                </span>
                <span className="text-xs text-slate-500">activos</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Grid Principal: Formulario + Padrón en Vivo */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5">
          <FormularioAltaFamilia ramas={ramas} />
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Padrón de Beneficiarios</h2>
              <p className="text-xs text-slate-500">
                Datos sincronizados en tiempo real con PostgreSQL (Neon)
              </p>
            </div>
          </div>

          {beneficiarios.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
              <p className="text-sm font-medium text-slate-700">
                Todavía no hay beneficiarios cargados
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Completá el formulario de la izquierda para registrar la primera familia.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {beneficiarios.map((b) => {
                const tutorPrincipal = b.familia.tutores[0];
                const autAnual = b.autorizaciones[0];
                const firmada = autAnual?.estado === "FIRMADA";
                const tieneAlertaMedica =
                  esDatoMedicoRelevante(b.fichaMedica?.alergias) ||
                  esDatoMedicoRelevante(b.fichaMedica?.dietaEspecial) ||
                  esDatoMedicoRelevante(b.fichaMedica?.medicacionHabitual);

                return (
                  <div
                    key={b.id}
                    className="rounded-xl border border-slate-200 p-4 hover:border-slate-300 transition space-y-2.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900">
                            {b.nombre} {b.apellido}
                          </h3>
                          <span
                            className="rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
                            style={{ backgroundColor: b.rama.colorHex }}
                          >
                            {b.rama.nombre}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {calcularEdad(b.fechaNacimiento)} años · DNI {b.dni}
                          {b.pequenoGrupo ? ` · ${b.pequenoGrupo.nombre}` : ""}
                        </p>
                      </div>

                      {autAnual && (
                        <form
                          action={async () => {
                            "use server";
                            await cambiarEstadoAutorizacion(autAnual.id, !firmada);
                          }}
                        >
                          <button
                            type="submit"
                            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                              firmada
                                ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                : "bg-amber-100 text-amber-800 hover:bg-amber-200"
                            }`}
                          >
                            {firmada ? "✓ Aut. Anual Firmada" : "⏳ Aut. Pendiente (Marcar)"}
                          </button>
                        </form>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-xs text-slate-600">
                      <span>
                        <strong>Familia {b.familia.apellidoPrincipal}:</strong>{" "}
                        {tutorPrincipal?.nombreCompleto} ({tutorPrincipal?.telefonoPrincipal})
                      </span>
                      <span className="text-slate-400">
                        {b.autorizaImagen ? "📷 Imagen autorizada" : "🚫 Sin uso de imagen"}
                      </span>
                    </div>

                    {tieneAlertaMedica && (
                      <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-900 flex flex-wrap gap-x-4 gap-y-1">
                        {b.fichaMedica?.alergias && (
                          <span>
                            <strong>Alergias:</strong> {b.fichaMedica.alergias}
                          </span>
                        )}
                        {b.fichaMedica?.dietaEspecial && (
                          <span>
                            <strong>Dieta:</strong> {b.fichaMedica.dietaEspecial}
                          </span>
                        )}
                        {b.fichaMedica?.medicacionHabitual && (
                          <span>
                            <strong>Medicación:</strong> {b.fichaMedica.medicacionHabitual}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <NavbarStaff
  titulo="Gestión Integral — Grupo Scout"
  subtitulo="Panel de Jefatura, Legajos y Salud"
  activa="JEFATURA"
/>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Cargando ramas y padrón desde la base de datos...
            </div>
          }
        >
          <TableroGrupoContent />
        </Suspense>
      </div>
    </main>
  );
}