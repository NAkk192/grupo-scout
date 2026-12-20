"use client";

export function BotonWhatsApp({
  titulo,
  contenido,
  ramaNombre,
}: {
  titulo: string;
  contenido: string;
  ramaNombre: string;
}) {
  const handleCompartir = () => {
    const texto = `⚜ *Grupo Scout — ${ramaNombre}*\n*${titulo}*\n\n${contenido}`;
    const url = `https://wa.me/?text=${encodeURIComponent(texto)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <button
      type="button"
      onClick={handleCompartir}
      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition cursor-pointer"
    >
      Compartir por WhatsApp
    </button>
  );
}