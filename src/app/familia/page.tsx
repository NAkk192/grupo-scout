import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { obtenerSesion } from "@/lib/session";
import { logoutAction } from "@/actions/auth";

function formatearPesos(valor: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(valor);
}

async function ContenidoPortalFamiliar() {
  const sesion = await obtenerSesion();
  if (!sesion || !sesion.familiaId) {
    redirect("/login");
  }

  const familia = await prisma.familia.findUnique({
    where: { id: sesion.familiaId },
    include: {
      tutores: true,
      beneficiarios: {
        include: {
          rama: true,
          pequenoGrupo: true,
          fichaMedica: true,
          autorizaciones: { where: { tipo: "ANUAL_INGRESO" }, take: 1 },
        },
      },
      movimientos: {
        orderBy: { fecha: "desc" },
        take: 10,
      },
    },
  });

  if (!familia) redirect("/login");

  const cargos = familia.movimientos
    .filter((m) => m.tipo === "CARGO_CUOTA")
    .reduce((acc, m) => acc + Number(m.monto), 0);
  const pagos = familia.movimientos
    .filter((m) => m.tipo === "PAGO_FAMILIA")
    .reduce((acc, m) => acc + Number(m.monto), 0);
  const saldoDeudor = cargos - pagos;

  return (
    <div className="space-y-6">
      {/* Bienvenida y Estado de Cuenta */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Grupo Familiar
          </p>
          <h2 className="text-xl font-bold text-slate-900 mt-1">
            Familia {familia.apellidoPrincipal}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Tutor conectado: {sesion.nombreCompleto} ({sesion.email})
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Estado de Cuotas del Grupo</p>
            <p
              className={`text-2xl font-extrabold mt-1 ${
                saldoDeudor <= 0 ? "text-emerald-700" : "text-amber-600"
              }`}
            >
              {saldoDeudor <= 0 ? "Al día" : formatearPesos(saldoDeudor)}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              saldoDeudor <= 0
                ? "bg-emerald-100 text-emerald-800"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            {saldoDeudor <= 0 ? "✓ Sin deuda" : "Saldo pendiente"}
          </span>
        </div>
      </div>

      {/* Hijos Inscriptos */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Mis Hijos en el Grupo ({familia.beneficiarios.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {familia.beneficiarios.map((b) => {
            const aut = b.autorizaciones[0];
            return (
              <div
                key={b.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
                style={{ borderTopWidth: "4px", borderTopColor: b.rama.colorHex }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-slate-900 text-base">
                      {b.nombre} {b.apellido}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {b.rama.nombre}
                      {b.pequenoGrupo ? ` · ${b.pequenoGrupo.nombre}` : ""}
                    </p>
                  </div>
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      aut?.estado === "FIRMADA"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {aut?.estado === "FIRMADA" ? "✓ Aut. Anual OK" : "⏳ Aut. Pendiente"}
                  </span>
                </div>

                <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700 space-y-1">
                  <p>
                    <strong>Obra Social:</strong> {b.fichaMedica?.obraSocial || "No informada"}{" "}
                    {b.fichaMedica?.nroAfiliado ? `(${b.fichaMedica.nroAfiliado})` : ""}
                  </p>
                  <p>
                    <strong>Grupo Sanguíneo:</strong> {b.fichaMedica?.grupoSanguineo || "—"}
                  </p>
                  <p>
                    <strong>Alergias / Dieta:</strong>{" "}
                    {b.fichaMedica?.alergias || "Ninguna"} ·{" "}
                    {b.fichaMedica?.dietaEspecial || "Normal"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Últimos Movimientos */}
      {familia.movimientos.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h3 className="text-base font-bold text-slate-900">Historial de Cuotas y Pagos</h3>
          <div className="divide-y divide-slate-100">
            {familia.movimientos.map((mov) => (
              <div key={mov.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-medium text-slate-900">{mov.concepto}</p>
                  <p className="text-slate-500">
                    {new Date(mov.fecha).toLocaleDateString("es-AR")}
                    {mov.metodoPago ? ` · ${mov.metodoPago}` : ""}
                  </p>
                </div>
                <span
                  className={`font-bold ${
                    mov.tipo === "PAGO_FAMILIA" ? "text-emerald-700" : "text-slate-800"
                  }`}
                >
                  {mov.tipo === "PAGO_FAMILIA" ? "+ " : "- "}
                  {formatearPesos(Number(mov.monto))}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function FamiliaPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-extrabold text-lg">
              ⚜
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 leading-tight">
                Portal de Familias — Grupo Scout
              </h1>
              <p className="text-xs text-slate-500">Legajos, salud y estado de cuenta</p>
            </div>
          </div>

          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Cargando datos de tu grupo familiar...
            </div>
          }
        >
          <ContenidoPortalFamiliar />
        </Suspense>
      </div>
    </main>
  );
}