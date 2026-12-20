import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { NavbarStaff } from "@/components/NavbarStaff";
import {
  crearCampamento,
  alternarInscripcionCampamento,
  publicarComunicado,
} from "@/actions/campamentos";
import { BotonWhatsApp } from "@/components/BotonWhatsApp";

function limpiarDatoMedico(valor?: string | null) {
  if (!valor) return null;
  const limpio = valor.trim();
  if (["", "ninguna", "ninguno", "normal", "no", "-"].includes(limpio.toLowerCase())) {
    return null;
  }
  return limpio;
}

async function ContenidoCampamentos() {
  const [ramas, campamentos, beneficiarios, comunicados] = await Promise.all([
    prisma.rama.findMany({ orderBy: { edadMin: "asc" } }),
    prisma.actividad.findMany({
      where: { tipo: "CAMPAMENTO" },
      orderBy: { fechaInicio: "desc" },
      include: {
        rama: true,
        inscripciones: {
          include: {
            beneficiario: {
              include: { rama: true, fichaMedica: true },
            },
          },
        },
      },
    }),
    prisma.beneficiario.findMany({
      where: { estado: "ACTIVO" },
      orderBy: [{ apellido: "asc" }, { nombre: "asc" }],
      include: { rama: true, fichaMedica: true },
    }),
    prisma.comunicado.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { rama: true, autor: true },
    }),
  ]);

  const campamentoActivo = campamentos[0];
  const confirmados =
    campamentoActivo?.inscripciones.filter((i) => i.confirmado) ?? [];

  const resumenSaludCampamento = confirmados
    .map((ins) => {
      const fm = ins.beneficiario.fichaMedica;
      const alergias = limpiarDatoMedico(fm?.alergias);
      const dieta = limpiarDatoMedico(fm?.dietaEspecial);
      const medicacion = limpiarDatoMedico(fm?.medicacionHabitual);
      if (!alergias && !dieta && !medicacion) return null;
      return {
        id: ins.beneficiario.id,
        nombre: `${ins.beneficiario.nombre} ${ins.beneficiario.apellido}`,
        rama: ins.beneficiario.rama.nombre,
        alergias,
        dieta,
        medicacion,
      };
    })
    .filter(Boolean) as {
    id: string;
    nombre: string;
    rama: string;
    alergias: string | null;
    dieta: string | null;
    medicacion: string | null;
  }[];

  const hoyISO = new Date().toISOString().split("T")[0];

  return (
    <div className="space-y-8">
      {/* Bloque 1: Campamentos + Consolidado Médico */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          action={crearCampamento}
          className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
        >
          <h2 className="text-base font-bold text-slate-900">
            Programar Nuevo Campamento
          </h2>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Nombre del Campamento *
            </label>
            <input
              name="titulo"
              required
              placeholder="Ej: Campamento de Verano 2027"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Alcance
              </label>
              <select
                name="ramaId"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
              >
                <option value="">Todo el Grupo</option>
                {ramas.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Costo estimado ($)
              </label>
              <input
                type="number"
                name="costoEstimado"
                min="0"
                placeholder="Ej: 45000"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Salida *
              </label>
              <input
                type="date"
                name="fechaInicio"
                required
                defaultValue={hoyISO}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Regreso
              </label>
              <input
                type="date"
                name="fechaFin"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Lugar / Campo Scout
            </label>
            <input
              name="ubicacion"
              placeholder="Ej: Potrero de los Funes"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition cursor-pointer"
          >
            + Crear Campamento
          </button>
        </form>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          {!campamentoActivo ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
              <p className="text-sm font-medium text-slate-700">
                No hay campamentos creados todavía
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Creá el próximo campamento para habilitar las confirmaciones y el resumen de dietas.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                    Próximo Campamento · {campamentoActivo.rama?.nombre ?? "Todo el Grupo"}
                  </span>
                  <h2 className="text-lg font-bold text-slate-900">
                    {campamentoActivo.titulo}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {new Date(campamentoActivo.fechaInicio).toLocaleDateString("es-AR")}
                    {campamentoActivo.ubicacion ? ` · ${campamentoActivo.ubicacion}` : ""}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                  {confirmados.length} confirmados
                </span>
              </div>

              {/* Resumen automático de cocina y botiquín */}
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-900">
                  Consolidado de Salud y Dietas (Cocina y Botiquín)
                </h3>
                {resumenSaludCampamento.length === 0 ? (
                  <p className="text-xs text-rose-800">
                    Sin alertas de alergias, dietas especiales o medicación entre los confirmados.
                  </p>
                ) : (
                  <ul className="space-y-1 text-xs text-rose-900">
                    {resumenSaludCampamento.map((item) => (
                      <li key={item.id}>
                        <strong>{item.nombre}</strong> ({item.rama}):{" "}
                        {[
                          item.alergias && `Alergia: ${item.alergias}`,
                          item.dieta && `Dieta: ${item.dieta}`,
                          item.medicacion && `Medicación: ${item.medicacion}`,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Lista de RSVP */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Confirmaciones de Asistencia (RSVP)
                </h3>
                {beneficiarios.map((b) => {
                  const insc = campamentoActivo.inscripciones.find(
                    (i) => i.beneficiarioId === b.id
                  );
                  const estaConfirmado = Boolean(insc?.confirmado);

                  return (
                    <div
                      key={b.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900">
                          {b.nombre} {b.apellido}
                        </p>
                        <p className="text-slate-500">{b.rama.nombre}</p>
                      </div>
                      <form
                        action={async () => {
                          "use server";
                          await alternarInscripcionCampamento(
                            campamentoActivo.id,
                            b.id,
                            !estaConfirmado
                          );
                        }}
                      >
                        <button
                          type="submit"
                          className={`rounded-lg px-3 py-1.5 font-semibold transition cursor-pointer ${
                            estaConfirmado
                              ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                              : "bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                          }`}
                        >
                          {estaConfirmado ? "✓ Confirmado" : "Marcar Confirmado"}
                        </button>
                      </form>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Bloque 2: Tablón de Avisos Seguro (Safe from Harm) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          action={publicarComunicado}
          className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
        >
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Publicar Aviso Institucional
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Canal unidireccional (Safe from Harm) con enlace directo a WhatsApp.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Título del Aviso *
            </label>
            <input
              name="titulo"
              required
              placeholder="Ej: Lista de mochila y horario de salida"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Destinatarios
            </label>
            <select
              name="ramaId"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
            >
              <option value="">Todas las Ramas</option>
              {ramas.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Mensaje *
            </label>
            <textarea
              name="contenido"
              required
              rows={4}
              placeholder="Recordamos traer bolsa de dormir, jarro, linterna y autorización firmada..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              name="urgente"
              className="h-4 w-4 rounded border-slate-300 text-rose-600"
            />
            Marcar como aviso importante / urgente
          </label>

          <button
            type="submit"
            className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition cursor-pointer"
          >
            Publicar Aviso
          </button>
        </form>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Cartelera de Avisos</h2>

          {comunicados.length === 0 ? (
            <p className="text-sm text-slate-500">
              Aún no se publicaron avisos en la cartelera.
            </p>
          ) : (
            <div className="space-y-3">
              {comunicados.map((com) => {
                const ramaNombre = com.rama?.nombre ?? "Todo el Grupo";
                return (
                  <div
                    key={com.id}
                    className={`rounded-xl border p-4 space-y-2 ${
                      com.urgente
                        ? "border-rose-200 bg-rose-50/60"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900 text-sm">
                            {com.titulo}
                          </h3>
                          {com.urgente && (
                            <span className="rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white uppercase">
                              Urgente
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {ramaNombre} · {new Date(com.createdAt).toLocaleDateString("es-AR")}
                        </p>
                      </div>
                      <BotonWhatsApp
                        titulo={com.titulo}
                        contenido={com.contenido}
                        ramaNombre={ramaNombre}
                      />
                    </div>
                    <p className="text-xs text-slate-700 whitespace-pre-line">
                      {com.contenido}
                    </p>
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

export default function CampamentosPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <NavbarStaff
        titulo="Campamentos y Tablón de Avisos"
        subtitulo="Logística de salidas, consolidado de salud y comunicación segura"
        activa="CAMPAMENTOS"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Cargando campamentos y avisos...
            </div>
          }
        >
          <ContenidoCampamentos />
        </Suspense>
      </div>
    </main>
  );
}