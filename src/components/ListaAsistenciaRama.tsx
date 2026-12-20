"use client";

import { useTransition } from "react";
import { marcarAsistencia } from "@/actions/asistencia";
import { EstadoAsistencia } from "@/generated/prisma/client";

type BeneficiarioItem = {
  id: string;
  nombre: string;
  apellido: string;
  pequenoGrupo: { nombre: string } | null;
  alertaMedica: string | null;
  estadoActual: EstadoAsistencia | null;
};

export function ListaAsistenciaRama({
  actividadId,
  beneficiarios,
}: {
  actividadId: string;
  beneficiarios: BeneficiarioItem[];
}) {
  const [isPending, startTransition] = useTransition();

  const presentes = beneficiarios.filter((b) => b.estadoActual === "PRESENTE").length;
  const ausentes = beneficiarios.filter((b) => b.estadoActual === "AUSENTE").length;
  const justificados = beneficiarios.filter((b) => b.estadoActual === "JUSTIFICADO").length;

  const handleMarcar = (beneficiarioId: string, estado: EstadoAsistencia) => {
    startTransition(async () => {
      await marcarAsistencia(actividadId, beneficiarioId, estado);
    });
  };

  return (
    <div className="space-y-4">
      {/* Resumen rápido */}
      <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-3 text-center">
        <div className="rounded-lg bg-white p-2 shadow-xs">
          <p className="text-xl font-extrabold text-emerald-700">{presentes}</p>
          <p className="text-[11px] font-medium text-slate-600">Presentes</p>
        </div>
        <div className="rounded-lg bg-white p-2 shadow-xs">
          <p className="text-xl font-extrabold text-amber-600">{justificados}</p>
          <p className="text-[11px] font-medium text-slate-600">Justificados</p>
        </div>
        <div className="rounded-lg bg-white p-2 shadow-xs">
          <p className="text-xl font-extrabold text-rose-600">{ausentes}</p>
          <p className="text-[11px] font-medium text-slate-600">Ausentes</p>
        </div>
      </div>

      {beneficiarios.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          Esta rama aún no tiene beneficiarios inscriptos.
        </p>
      ) : (
        <div className="space-y-2.5">
          {beneficiarios.map((b) => (
            <div
              key={b.id}
              className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <p className="font-bold text-slate-900 text-sm">
                  {b.nombre} {b.apellido}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-0.5">
                  <span>{b.pequenoGrupo?.nombre ?? "Sin patrulla/seisena"}</span>
                  {b.alertaMedica && (
                    <span className="rounded bg-rose-100 px-1.5 py-0.5 font-semibold text-rose-800">
                      ⚠ {b.alertaMedica}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5 sm:w-auto w-full">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleMarcar(b.id, "PRESENTE")}
                  className={`rounded-lg px-3 py-2 text-xs font-bold transition cursor-pointer ${
                    b.estadoActual === "PRESENTE"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                  }`}
                >
                  Presente
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleMarcar(b.id, "JUSTIFICADO")}
                  className={`rounded-lg px-3 py-2 text-xs font-bold transition cursor-pointer ${
                    b.estadoActual === "JUSTIFICADO"
                      ? "bg-amber-500 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-amber-50 hover:text-amber-700"
                  }`}
                >
                  Aviso
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleMarcar(b.id, "AUSENTE")}
                  className={`rounded-lg px-3 py-2 text-xs font-bold transition cursor-pointer ${
                    b.estadoActual === "AUSENTE"
                      ? "bg-rose-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-700"
                  }`}
                >
                  Ausente
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}