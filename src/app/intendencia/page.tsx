import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { NavbarStaff } from "@/components/NavbarStaff";
import {
  crearItemInventario,
  registrarPrestamoItem,
  registrarDevolucionItem,
} from "@/actions/intendencia";

const ETIQUETA_ESTADO: Record<string, { texto: string; clase: string }> = {
  OPTIMO: { texto: "Óptimo", clase: "bg-emerald-100 text-emerald-800" },
  REQUIERE_REPARACION: { texto: "Reparar", clase: "bg-amber-100 text-amber-800" },
  EN_MANTENIMIENTO: { texto: "Mantenimiento", clase: "bg-blue-100 text-blue-800" },
  BAJA: { texto: "Baja", clase: "bg-rose-100 text-rose-800" },
};

async function ContenidoIntendencia() {
  const [items, ramas] = await Promise.all([
    prisma.inventarioItem.findMany({
      orderBy: [{ categoria: "asc" }, { codigo: "asc" }],
      include: {
        prestamos: {
          where: { fechaDevolucion: null },
          include: { rama: true, responsable: true },
          take: 1,
        },
      },
    }),
    prisma.rama.findMany({ orderBy: { edadMin: "asc" } }),
  ]);

  const prestadosCount = items.filter((i) => i.prestamos.length > 0).length;
  const repararCount = items.filter(
    (i) => i.estadoFisico === "REQUIERE_REPARACION" || i.estadoFisico === "EN_MANTENIMIENTO"
  ).length;

  return (
    <div className="space-y-6">
      {/* Resumen rápido */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total de Equipos</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{items.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">En Préstamo / Campamento</p>
          <p className="text-2xl font-extrabold text-blue-700 mt-1">{prestadosCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Requieren Revisión</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">{repararCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Formulario de Alta de Equipo */}
        <form
          action={crearItemInventario}
          className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
        >
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Cargar Equipo al Inventario
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Usá códigos cortos para identificar carpas, ollas o botiquines.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Código *
              </label>
              <input
                name="codigo"
                required
                placeholder="Ej: CARP-01"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Categoría
              </label>
              <select
                name="categoria"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
              >
                <option value="Carpas">Carpas y Refugio</option>
                <option value="Cocina">Cocina y Comedor</option>
                <option value="Herramientas">Herramientas y Sogas</option>
                <option value="Botiquín">Botiquín y Salud</option>
                <option value="Otro">Otro</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Descripción del Equipo *
            </label>
            <input
              name="nombre"
              required
              placeholder="Ej: Carpa Iglú 4 personas con sobretecho"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Ubicación en Depósito
              </label>
              <input
                name="ubicacionDeposito"
                placeholder="Ej: Estante A2"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Estado Físico
              </label>
              <select
                name="estadoFisico"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
              >
                <option value="OPTIMO">Óptimo</option>
                <option value="REQUIERE_REPARACION">Requiere reparación</option>
                <option value="EN_MANTENIMIENTO">En mantenimiento</option>
                <option value="BAJA">Baja</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition cursor-pointer"
          >
            Guardar en Inventario
          </button>
        </form>

        {/* Listado y Préstamos */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Catálogo y Préstamos</h2>

          {items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
              <p className="text-sm font-medium text-slate-700">
                Todavía no hay equipos cargados
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Cargá la primera carpa, olla o botiquín desde el formulario de la izquierda.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => {
                const prestamoActivo = item.prestamos[0];
                const badge = ETIQUETA_ESTADO[item.estadoFisico] ?? ETIQUETA_ESTADO.OPTIMO;

                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-mono font-bold text-slate-700">
                            {item.codigo}
                          </span>
                          <h3 className="font-bold text-slate-900 text-sm">{item.nombre}</h3>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {item.categoria}
                          {item.ubicacionDeposito ? ` · ${item.ubicacionDeposito}` : ""}
                        </p>
                      </div>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${badge.clase}`}>
                        {badge.texto}
                      </span>
                    </div>

                    {prestamoActivo ? (
                      <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-blue-900">
                          <strong>Retirado por {prestamoActivo.rama.nombre}</strong> el{" "}
                          {new Date(prestamoActivo.fechaRetiro).toLocaleDateString("es-AR")}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <form
                            action={async () => {
                              "use server";
                              await registrarDevolucionItem(
                                prestamoActivo.id,
                                item.id,
                                "OPTIMO",
                                "Devuelto completo y limpio"
                              );
                            }}
                          >
                            <button
                              type="submit"
                              className="rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                            >
                              Devolver OK
                            </button>
                          </form>
                          <form
                            action={async () => {
                              "use server";
                              await registrarDevolucionItem(
                                prestamoActivo.id,
                                item.id,
                                "REQUIERE_REPARACION",
                                "Devuelto con observaciones"
                              );
                            }}
                          >
                            <button
                              type="submit"
                              className="rounded-lg bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-600 cursor-pointer"
                            >
                              Devolver c/ Falla
                            </button>
                          </form>
                        </div>
                      </div>
                    ) : (
                      <form
                        action={registrarPrestamoItem}
                        className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5"
                      >
                        <input type="hidden" name="itemId" value={item.id} />
                        <select
                          name="ramaId"
                          required
                          className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800 bg-white"
                        >
                          {ramas.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.nombre}
                            </option>
                          ))}
                        </select>
                        <button
                          type="submit"
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                        >
                          Prestar a Rama
                        </button>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function IntendenciaPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <NavbarStaff
        titulo="Intendencia e Inventario"
        subtitulo="Control de carpas, equipo de cocina, herramientas y préstamos"
        activa="INTENDENCIA"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Cargando inventario...
            </div>
          }
        >
          <ContenidoIntendencia />
        </Suspense>
      </div>
    </main>
  );
}