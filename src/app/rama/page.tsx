import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { crearActividadRama } from "@/actions/asistencia";
import { ListaAsistenciaRama } from "@/components/ListaAsistenciaRama";
import { NavbarStaff } from "@/components/NavbarStaff";

function limpiarDatoMedico(valor?: string | null) {
  if (!valor) return null;
  const limpio = valor.trim();
  if (["", "ninguna", "ninguno", "normal", "no", "-"].includes(limpio.toLowerCase())) {
    return null;
  }
  return limpio;
}

async function ContenidoRama({
  searchParams,
}: {
  searchParams: Promise<{ ramaId?: string; actividadId?: string }>;
}) {
  const params = await searchParams;
  const ramas = await prisma.rama.findMany({ orderBy: { edadMin: "asc" } });

  const ramaActiva =
    ramas.find((r) => r.id === params.ramaId) ??
    ramas.find((r) => r.tipo === "MANADA") ??
    ramas[0];

  if (!ramaActiva) return <p>No hay ramas configuradas.</p>;

  const [actividades, beneficiarios] = await Promise.all([
    prisma.actividad.findMany({
      where: { ramaId: ramaActiva.id },
      orderBy: { fechaInicio: "desc" },
      take: 10,
    }),
    prisma.beneficiario.findMany({
      where: { ramaId: ramaActiva.id, estado: "ACTIVO" },
      orderBy: [{ apellido: "asc" }, { nombre: "asc" }],
      include: {
        pequenoGrupo: true,
        fichaMedica: true,
        asistencias: true,
      },
    }),
  ]);

  const actividadActiva =
    actividades.find((a) => a.id === params.actividadId) ?? actividades[0];

  const hoyISO = new Date().toISOString().split("T")[0];

  const listaBeneficiarios = beneficiarios.map((b) => {
    const registroAsistencia = actividadActiva
      ? b.asistencias.find((a) => a.actividadId === actividadActiva.id)
      : undefined;

    const alerta =
      limpiarDatoMedico(b.fichaMedica?.alergias) ||
      limpiarDatoMedico(b.fichaMedica?.dietaEspecial) ||
      limpiarDatoMedico(b.fichaMedica?.medicacionHabitual);

    return {
      id: b.id,
      nombre: b.nombre,
      apellido: b.apellido,
      pequenoGrupo: b.pequenoGrupo,
      alertaMedica: alerta,
      estadoActual: registroAsistencia?.estado ?? null,
    };
  });

  return (
    <div className="space-y-6">
      {/* Selector de Rama */}
      <div className="flex flex-wrap gap-2">
        {ramas.map((rama) => {
          const seleccionada = rama.id === ramaActiva.id;
          return (
            <Link
              key={rama.id}
              href={`/rama?ramaId=${rama.id}`}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                seleccionada
                  ? "text-white shadow-sm"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
              }`}
              style={seleccionada ? { backgroundColor: rama.colorHex } : undefined}
            >
              {rama.nombre}
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna izquierda: Crear / Elegir Reunión */}
        <div className="lg:col-span-5 space-y-4">
          <form
            action={crearActividadRama}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
          >
            <h2 className="text-base font-bold text-slate-900">
              Nueva Reunión o Salida ({ramaActiva.nombre})
            </h2>
            <input type="hidden" name="ramaId" value={ramaActiva.id} />

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Título de la actividad *
              </label>
              <input
                name="titulo"
                required
                defaultValue={`Reunión Sábado — ${ramaActiva.nombre}`}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Tipo</label>
                <select
                  name="tipo"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
                >
                  <option value="REUNION_SABADO">Reunión Sábado</option>
                  <option value="SALIDA_DIA">Salida de Día</option>
                  <option value="CAMPAMENTO">Campamento</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Fecha *</label>
                <input
                  type="date"
                  name="fecha"
                  required
                  defaultValue={hoyISO}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition cursor-pointer"
            >
              + Abrir Lista de Asistencia
            </button>
          </form>

          {actividades.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Reuniones Recientes
              </h3>
              {actividades.map((act) => {
                const esActiva = act.id === actividadActiva?.id;
                return (
                  <Link
                    key={act.id}
                    href={`/rama?ramaId=${ramaActiva.id}&actividadId=${act.id}`}
                    className={`block rounded-xl border p-3 text-xs transition ${
                      esActiva
                        ? "border-emerald-600 bg-emerald-50 font-semibold text-emerald-950"
                        : "border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <p>{act.titulo}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {new Date(act.fechaInicio).toLocaleDateString("es-AR")}
                    </p>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Columna derecha: Toma de Asistencia */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          {actividadActiva ? (
            <div className="space-y-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  {new Date(actividadActiva.fechaInicio).toLocaleDateString("es-AR")}
                </span>
                <h2 className="text-lg font-bold text-slate-900">{actividadActiva.titulo}</h2>
              </div>
              <ListaAsistenciaRama
                actividadId={actividadActiva.id}
                beneficiarios={listaBeneficiarios}
              />
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
              <p className="text-sm font-medium text-slate-700">
                Creá una reunión a la izquierda para empezar a tomar asistencia
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RamaPage({
  searchParams,
}: {
  searchParams: Promise<{ ramaId?: string; actividadId?: string }>;
}) {
  return (
    <main className="min-h-screen bg-slate-50">
      <NavbarStaff
        titulo="Operación de Rama — Asistencia"
        subtitulo="Vista rápida para dirigentes en patio y campamento"
        activa="RAMA"
        />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Cargando rama y lista de asistencia...
            </div>
          }
        >
          <ContenidoRama searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}