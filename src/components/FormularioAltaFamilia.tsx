"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { registrarFamiliaYBeneficiario, type EstadoFormulario } from "@/actions/familias";

type RamaConGrupos = {
  id: string;
  nombre: string;
  edadMin: number;
  edadMax: number;
  pequenosGrupos: { id: string; nombre: string }[];
};

const estadoInicial: EstadoFormulario = { ok: false, mensaje: "" };

export function FormularioAltaFamilia({ ramas }: { ramas: RamaConGrupos[] }) {
  const [state, formAction, isPending] = useActionState(
    registrarFamiliaYBeneficiario,
    estadoInicial
  );
  const [ramaSeleccionadaId, setRamaSeleccionadaId] = useState(ramas[0]?.id ?? "");
  const formRef = useRef<HTMLFormElement>(null);

  const ramaActual = ramas.find((r) => r.id === ramaSeleccionadaId);

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
    }
  }, [state.ok]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5"
    >
      <div>
        <h2 className="text-lg font-bold text-slate-900">Inscripción de Familia y Beneficiario</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Si cargás el DNI de un tutor ya registrado, el sistema agrupa automáticamente a los hermanos.
        </p>
      </div>

      {state.mensaje && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-medium ${
            state.ok
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {state.mensaje}
        </div>
      )}

      {/* Bloque 1: Familia y Tutor */}
      <fieldset className="space-y-3 border-t border-slate-100 pt-4">
        <legend className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          1. Grupo Familiar y Tutor Responsable
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Apellido de Familia *
            </label>
            <input
              name="apellidoFamilia"
              required
              placeholder="Ej: González"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Domicilio
            </label>
            <input
              name="direccion"
              placeholder="Ej: Av. Illia 450"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Nombre Completo del Tutor *
            </label>
            <input
              name="tutorNombre"
              required
              placeholder="Ej: Laura Méndez"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              DNI del Tutor *
            </label>
            <input
              name="tutorDni"
              required
              placeholder="Ej: 30123456"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Parentesco *
            </label>
            <select
              name="tutorParentesco"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white focus:border-emerald-600 focus:outline-none"
            >
              <option value="Madre">Madre</option>
              <option value="Padre">Padre</option>
              <option value="Tutor Legal">Tutor Legal</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Teléfono de Emergencia *
            </label>
            <input
              name="tutorTelefono"
              required
              placeholder="Ej: 2664-551234"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>
      </fieldset>

      {/* Bloque 2: Beneficiario */}
      <fieldset className="space-y-3 border-t border-slate-100 pt-4">
        <legend className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          2. Datos del Niño / Joven (Beneficiario)
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Nombre *</label>
            <input
              name="beneficiarioNombre"
              required
              placeholder="Ej: Sofía"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Apellido *</label>
            <input
              name="beneficiarioApellido"
              required
              placeholder="Ej: González"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">DNI *</label>
            <input
              name="beneficiarioDni"
              required
              placeholder="Ej: 48987654"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Fecha de Nacimiento *
            </label>
            <input
              type="date"
              name="fechaNacimiento"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Rama *</label>
            <select
              name="ramaId"
              value={ramaSeleccionadaId}
              onChange={(e) => setRamaSeleccionadaId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white focus:border-emerald-600 focus:outline-none"
            >
              {ramas.map((rama) => (
                <option key={rama.id} value={rama.id}>
                  {rama.nombre} ({rama.edadMin}–{rama.edadMax} años)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Seisena / Patrulla / Equipo
            </label>
            <select
              name="pequenoGrupoId"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white focus:border-emerald-600 focus:outline-none"
            >
              <option value="">Sin asignar aún</option>
              {ramaActual?.pequenosGrupos.map((pg) => (
                <option key={pg.id} value={pg.id}>
                  {pg.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2 pt-1 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            name="autorizaImagen"
            className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
          />
          La familia autoriza el uso institucional de imágenes (Safe from Harm).
        </label>
      </fieldset>

      {/* Bloque 3: Ficha Médica */}
      <fieldset className="space-y-3 border-t border-slate-100 pt-4">
        <legend className="text-xs font-semibold uppercase tracking-wider text-rose-700">
          3. Ficha Médica Básica
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Grupo Sanguíneo
            </label>
            <input
              name="grupoSanguineo"
              placeholder="Ej: 0+"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Obra Social</label>
            <input
              name="obraSocial"
              placeholder="Ej: OSDE / DOSEP"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">N° Afiliado</label>
            <input
              name="nroAfiliado"
              placeholder="Ej: 12345678/00"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Alergias</label>
            <input
              name="alergias"
              placeholder="Ninguna / Penicilina..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Dieta Especial</label>
            <input
              name="dietaEspecial"
              placeholder="Celíaco, vegetariano..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Medicación Habitual
            </label>
            <input
              name="medicacionHabitual"
              placeholder="Nombre y horario..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-60 transition cursor-pointer"
      >
        {isPending ? "Guardando en Neon..." : "Registrar en el Grupo Scout"}
      </button>
    </form>
  );
}