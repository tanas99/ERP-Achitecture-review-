import type { LocationId, VillageLocation } from "./types";


/**
 * The ten zones of Tana's Fairy Village (Master Prompt §5). Each one is a
 * building painted into the village background (2720×1536): `position` is the
 * centre of that painted building and `hotspot` the clickable area around it.
 */
export const VILLAGE_LOCATIONS: readonly VillageLocation[] = [
  {
    id: "castillo",
    name: "Castillo de Dirección General",
    department: "Dirección General",
    description: "Centro de coordinación y supervisión de toda la aldea.",
    erpLinks: [{ label: "Panel", href: "/dashboard" }],
    position: { x: 1120, y: 270 },
    hotspot: { rx: 220, ry: 200 },
  },
  {
    id: "sala-reuniones",
    name: "Sala de Reuniones Mágicas",
    department: "Coordinación",
    description:
      "Donde los agentes presentarán sus informes y planes de acción.",
    erpLinks: [],
    position: { x: 964, y: 600 },
    hotspot: { rx: 120, ry: 125 },
  },
  {
    id: "casa-administracion",
    name: "Casa de Administración",
    department: "Administración",
    description: "Documentos, agenda y coordinación de entregas.",
    erpLinks: [{ label: "Calendario", href: "/calendario" }],
    position: { x: 1600, y: 510 },
    hotspot: { rx: 180, ry: 240 },
  },
  {
    id: "tesoreria",
    name: "Tesorería Mágica",
    department: "Finanzas",
    description: "Ingresos, gastos, costos y rentabilidad.",
    erpLinks: [{ label: "Pedidos y pagos", href: "/pedidos" }],
    position: { x: 2280, y: 580 },
    hotspot: { rx: 250, ry: 290 },
  },
  {
    id: "panaderia",
    name: "Panadería Encantada",
    department: "Producción",
    description: "Pedidos confirmados, recetas, fichas técnicas y producción.",
    erpLinks: [
      { label: "Producción", href: "/produccion" },
      { label: "Pedidos", href: "/pedidos" },
    ],
    position: { x: 2190, y: 1100 },
    hotspot: { rx: 220, ry: 190 },
  },
  {
    id: "jardin",
    name: "Jardín de Suministros",
    department: "Inventario y Compras",
    description: "Ingredientes, existencias, compras y proveedores.",
    erpLinks: [],
    position: { x: 1120, y: 1220 },
    hotspot: { rx: 320, ry: 180 },
  },
  {
    id: "estudio",
    name: "Estudio Creativo",
    department: "Marketing",
    description: "Contenido, campañas y marketing.",
    erpLinks: [{ label: "Leads", href: "/leads" }],
    position: { x: 480, y: 1120 },
    hotspot: { rx: 250, ry: 170 },
  },
  {
    id: "casa-equipo",
    name: "Casa del Equipo",
    department: "Recursos Humanos",
    description: "Horarios, asistencia y tareas del personal.",
    erpLinks: [],
    position: { x: 420, y: 780 },
    hotspot: { rx: 270, ry: 140 },
  },
  {
    id: "mercado",
    name: "Mercado de los Clientes",
    department: "Comercial",
    description: "Solicitudes, cotizaciones, pedidos y ventas.",
    erpLinks: [
      { label: "Clientes", href: "/clientes" },
      { label: "Cotizaciones", href: "/cotizaciones" },
    ],
    position: { x: 480, y: 465 },
    hotspot: { rx: 230, ry: 115 },
  },
  {
    id: "plaza",
    name: "Plaza Central",
    department: "Resumen general",
    description: "Resumen del día, noticias y notificaciones de la aldea.",
    erpLinks: [{ label: "Panel", href: "/dashboard" }],
    position: { x: 1400, y: 880 },
    hotspot: { rx: 270, ry: 105 },
  },
];

export function findLocation(id: LocationId): VillageLocation {
  const location = VILLAGE_LOCATIONS.find((l) => l.id === id);
  if (!location) throw new Error(`Unknown village location: ${id}`);
  return location;
}
