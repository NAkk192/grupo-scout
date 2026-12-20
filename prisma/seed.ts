import "dotenv/config";
import {
  PrismaClient,
  TipoRama,
  TipoPequenoGrupo,
  RolGlobal,
} from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  // 1. Cargar las 5 ramas oficiales
  const ramasData = [
    { tipo: TipoRama.MANADA, nombre: "Manada de Lobatos y Lobeznas", edadMin: 7, edadMax: 11, colorHex: "#eab308" },
    { tipo: TipoRama.UNIDAD_SCOUT, nombre: "Unidad Scout", edadMin: 11, edadMax: 14, colorHex: "#16a34a" },
    { tipo: TipoRama.RAIDERS, nombre: "Comunidad de Caminantes", edadMin: 14, edadMax: 17, colorHex: "#2563eb" },
    { tipo: TipoRama.ROVERS, nombre: "Comunidad Rover", edadMin: 17, edadMax: 21, colorHex: "#dc2626" },
  ];

  for (const rama of ramasData) {
    await prisma.rama.upsert({
      where: { tipo: rama.tipo },
      update: {},
      create: rama,
    });
  }

  const manada = await prisma.rama.findUniqueOrThrow({ where: { tipo: TipoRama.MANADA } });
  const unidad = await prisma.rama.findUniqueOrThrow({ where: { tipo: TipoRama.UNIDAD_SCOUT } });

  // 2. Pequeños grupos de ejemplo
  await prisma.pequenoGrupo.upsert({
    where: { id: "seed-seisena-blanca" },
    update: {},
    create: {
      id: "seed-seisena-blanca",
      ramaId: manada.id,
      nombre: "Seisena Blanca",
      tipo: TipoPequenoGrupo.SEISENA,
    },
  });

  await prisma.pequenoGrupo.upsert({
    where: { id: "seed-patrulla-halcones" },
    update: {},
    create: {
      id: "seed-patrulla-halcones",
      ramaId: unidad.id,
      nombre: "Patrulla Halcones",
      tipo: TipoPequenoGrupo.PATRULLA,
    },
  });

  // 3. Usuario administrador de Jefatura de Grupo
  await prisma.usuario.upsert({
    where: { email: "jefatura@gruposcout.org" },
    update: {},
    create: {
      email: "jefatura@gruposcout.org",
      nombreCompleto: "Jefatura de Grupo",
      rolGlobal: RolGlobal.JEFATURA,
      activo: true,
    },
  });

  console.log("Base de datos Neon inicializada con éxito.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });