"use client";

import { useActionState, useState } from "react";
import {
  iniciarSesionPorEmail,
  iniciarSesionTutorPorDni,
  type EstadoLogin,
} from "@/actions/auth";

const estadoInicial: EstadoLogin = {};

export default function LoginPage() {
  const [modo, setModo] = useState<"STAFF" | "FAMILIA">("STAFF");
  const [stateStaff, actionStaff, pendingStaff] = useActionState(
    iniciarSesionPorEmail,
    estadoInicial
  );
  const [stateFamilia, actionFamilia, pendingFamilia] = useActionState(
    iniciarSesionTutorPorDni,
    estadoInicial
  );

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-1.5">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center font-extrabold text-2xl">
            ⚜
          </div>
          <h1 className="text-xl font-bold text-slate-900">Grupo Scout — Acceso</h1>
          <p className="text-xs text-slate-500">
            Ingresá según tu perfil en la agrupación
          </p>
        </div>

        {/* Selector de tipo de acceso */}
        <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setModo("STAFF")}
            className={`rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
              modo === "STAFF"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Dirigentes y Jefatura
          </button>
          <button
            type="button"
            onClick={() => setModo("FAMILIA")}
            className={`rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
              modo === "FAMILIA"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Portal de Familias
          </button>
        </div>

        {modo === "STAFF" ? (
          <form action={actionStaff} className="space-y-4">
            {stateStaff.error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-800">
                {stateStaff.error}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Correo institucional registrado *
              </label>
              <input
                type="email"
                name="email"
                required
                defaultValue="jefatura@gruposcout.org"
                placeholder="tu-correo@gruposcout.org"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={pendingStaff}
              className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 transition cursor-pointer"
            >
              {pendingStaff ? "Verificando..." : "Ingresar al Sistema"}
            </button>
          </form>
        ) : (
          <form action={actionFamilia} className="space-y-4">
            {stateFamilia.error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-800">
                {stateFamilia.error}
              </div>
            )}

            <p className="text-xs text-slate-500">
              Ingresá el DNI del tutor registrado en la inscripción para vincular a tus hijos.
            </p>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                DNI del Tutor *
              </label>
              <input
                name="dni"
                required
                placeholder="Ej: 2665018928"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tu Correo Electrónico *
              </label>
              <input
                type="email"
                name="email"
                required
                placeholder="familia@ejemplo.com"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={pendingFamilia}
              className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 transition cursor-pointer"
            >
              {pendingFamilia ? "Ingresando..." : "Entrar al Portal Familiar"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}