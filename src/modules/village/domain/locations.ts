import type { LocationId, VillageLocation } from "./types";

/**
 * The ten zones of Tana's Fairy Village (Master Prompt §5). Positions are on a
 * 2400×1600 world: the castle at the top, the plaza in the middle and the rest
 * of the village around it.
 */
export const VILLAGE_LOCATIONS: readonly VillageLocation[] = [
  {
    id: "castillo",
    name: "Castillo de Dirección General",
    department: "Dirección General",
    description: "Centro de coordinación y supervisión de toda la aldea.",
    erpLinks: [{ label: "Panel", href: "/dashboard" }],
    position: { x: 1200, y: 300 },
    roof: "fucsia",
    walls: "blanco",
  },
  {
    id: "sala-reuniones",
    name: "Sala de Reuniones Mágicas",
    department: "Coordinación",
    description: "Donde los agentes presentarán sus informes y planes de acción.",
    erpLinks: [],
    position: { x: 1700, y: 430 },
    roof: "amarillo",
    walls: "blanco",
  },
  {
    id: "casa-administracion",
    name: "Casa de Administración",
    department: "Administración",
    description: "Documentos, agenda y coordinación de entregas.",
    erpLinks: [{ label: "Calendario", href: "/calendario" }],
    position: { x: 2030, y: 760 },
    roof: "oliva",
    walls: "amarillo",
  },
  {
    id: "tesoreria",
    name: "Tesorería Mágica",
    department: "Finanzas",
    description: "Ingresos, gastos, costos y rentabilidad.",
    erpLinks: [{ label: "Pedidos y pagos", href: "/pedidos" }],
    position: { x: 1950, y: 1130 },
    roof: "naranja",
    walls: "blanco",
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
    position: { x: 1560, y: 1360 },
    roof: "rosa",
    walls: "amarillo",
  },
  {
    id: "jardin",
    name: "Jardín de Suministros",
    department: "Inventario y Compras",
    description: "Ingredientes, existencias, compras y proveedores.",
    erpLinks: [],
    position: { x: 1040, y: 1380 },
    roof: "oliva",
    walls: "blanco",
  },
  {
    id: "estudio",
    name: "Estudio Creativo",
    department: "Marketing",
    description: "Contenido, campañas y marketing.",
    erpLinks: [{ label: "Leads", href: "/leads" }],
    position: { x: 600, y: 1220 },
    roof: "fucsia",
    walls: "amarillo",
  },
  {
    id: "casa-equipo",
    name: "Casa del Equipo",
    department: "Recursos Humanos",
    description: "Horarios, asistencia y tareas del personal.",
    erpLinks: [],
    position: { x: 420, y: 850 },
    roof: "naranja",
    walls: "amarillo",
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
    position: { x: 690, y: 450 },
    roof: "rosa",
    walls: "blanco",
  },
  {
    id: "plaza",
    name: "Plaza Central",
    department: "Resumen general",
    description: "Resumen del día, noticias y notificaciones de la aldea.",
    erpLinks: [{ label: "Panel", href: "/dashboard" }],
    position: { x: 1200, y: 830 },
    roof: "amarillo",
    walls: "blanco",
  },
];

export function findLocation(id: LocationId): VillageLocation {
  const location = VILLAGE_LOCATIONS.find((l) => l.id === id);
  if (!location) throw new Error(`Unknown village location: ${id}`);
  return location;
}
