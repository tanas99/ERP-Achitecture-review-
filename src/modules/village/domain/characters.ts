import type {
  AgentStatus,
  CharacterId,
  LocationId,
  VillageCharacter,
} from "./types";

/**
 * The eight agents of the village (Master Prompt §6). Names are initial
 * proposals and will be editable from Configuración. Their painted
 * illustrations live in /public/assets/fairy-village/painted/characters.
 * `spot` is where each one stands on the village. No agent is connected yet.
 */
export const VILLAGE_CHARACTERS: readonly VillageCharacter[] = [
  {
    id: "victoria",
    name: "Victoria",
    title: "Hada de Dirección General",
    department: "Dirección General",
    kind: "HADA",
    personality:
      "Serena y organizada; ve el panorama completo y pone prioridades.",
    responsibilities: [
      "Coordinar a los demás agentes",
      "Preparar el informe ejecutivo diario",
      "Detectar tareas atrasadas o bloqueadas",
    ],
    plannedTools: [
      "Leer el panel",
      "Leer pedidos y producción",
      "Crear tareas para otros agentes",
    ],
    requiresApproval: [
      "Cualquier acción fuera de sus herramientas autorizadas",
    ],
    home: "castillo",
    spot: { x: 1380, y: 540 },
  },
  {
    id: "sofia",
    name: "Sofía",
    title: "Hada comerciante",
    department: "Comercial",
    kind: "HADA",
    personality: "Cálida y conversadora; recuerda a cada cliente.",
    responsibilities: [
      "Atender solicitudes de clientes",
      "Preparar cotizaciones con precios autorizados",
      "Dar seguimiento a pedidos sin confirmar",
    ],
    plannedTools: [
      "Leer clientes y leads",
      "Leer cotizaciones",
      "Preparar borradores de cotización",
    ],
    requiresApproval: [
      "Descuentos o precios fuera de los límites",
      "Enviar mensajes a clientes",
    ],
    home: "mercado",
    spot: { x: 680, y: 590 },
  },
  {
    id: "tomas",
    name: "Tomás",
    title: "Elfo de la tesorería",
    department: "Finanzas",
    kind: "ELFO",
    personality: "Meticuloso y prudente; le gustan los números claros.",
    responsibilities: [
      "Consultar ingresos, gastos y cuentas por cobrar",
      "Calcular costos y márgenes",
      "Preparar el flujo de caja",
    ],
    plannedTools: ["Leer pagos y saldos", "Preparar reportes financieros"],
    requiresApproval: [
      "Pagos, transferencias o movimientos bancarios (nunca los ejecuta)",
    ],
    home: "tesoreria",
    spot: { x: 2110, y: 870 },
  },
  {
    id: "amelia",
    name: "Amelia",
    title: "Hada pastelera",
    department: "Producción",
    kind: "HADA",
    personality: "Alegre y detallista; nada sale del horno sin revisar.",
    responsibilities: [
      "Organizar la producción por fecha y hora de entrega",
      "Detectar pedidos con información incompleta",
      "Calcular necesidades de ingredientes",
    ],
    plannedTools: ["Leer pedidos confirmados", "Leer el tablero de producción"],
    requiresApproval: ["Cambiar recetas oficiales"],
    home: "panaderia",
    spot: { x: 1940, y: 1250 },
  },
  {
    id: "mateo",
    name: "Mateo",
    title: "Elfo jardinero de suministros",
    department: "Inventario y Compras",
    kind: "ELFO",
    personality: "Tranquilo y previsor; siempre sabe qué falta.",
    responsibilities: [
      "Controlar existencias y stock mínimo",
      "Calcular necesidades de compra",
      "Preparar órdenes de compra",
    ],
    plannedTools: ["Leer inventario (cuando el módulo esté en el código)"],
    requiresApproval: ["Confirmar compras o comprometer dinero"],
    home: "jardin",
    spot: { x: 1450, y: 1380 },
  },
  {
    id: "luna",
    name: "Luna",
    title: "Hada artista",
    department: "Marketing",
    kind: "HADA",
    personality: "Creativa y curiosa; siempre trae ideas nuevas.",
    responsibilities: [
      "Preparar el calendario de contenidos",
      "Proponer ideas y borradores de captions",
      "Analizar métricas de Instagram y Meta Ads",
    ],
    plannedTools: ["Leer leads por origen", "Preparar borradores de contenido"],
    requiresApproval: [
      "Publicar contenido",
      "Cambiar presupuestos de anuncios",
    ],
    home: "estudio",
    spot: { x: 800, y: 1250 },
  },
  {
    id: "valentina",
    name: "Valentina",
    title: "Hada organizadora del equipo",
    department: "Recursos Humanos",
    kind: "HADA",
    personality: "Empática y ordenada; cuida que el equipo no se sobrecargue.",
    responsibilities: [
      "Organizar turnos y horarios",
      "Preparar reportes de asistencia",
      "Registrar tareas asignadas",
    ],
    plannedTools: ["Leer horarios (por construir)"],
    requiresApproval: [
      "Contratar, despedir, sancionar o cambiar salarios (nunca lo decide sola)",
    ],
    home: "casa-equipo",
    spot: { x: 740, y: 850 },
  },
  {
    id: "marina",
    name: "Marina",
    title: "Elfa archivista",
    department: "Administración",
    kind: "ELFA",
    personality: "Precisa y amable; cada documento en su lugar.",
    responsibilities: [
      "Organizar documentos y agenda",
      "Coordinar entregas",
      "Preparar documentos administrativos",
    ],
    plannedTools: ["Leer el calendario de entregas"],
    requiresApproval: ["Enviar correos o invitaciones en tu nombre"],
    home: "casa-administracion",
    spot: { x: 1770, y: 780 },
  },
];

/**
 * Status shown on the map. There is no agent engine yet, so every agent is
 * DESCONECTADO. Fase 5 replaces this with state read from the backend.
 */
export function currentStatus(id: CharacterId): AgentStatus {
  void id; // state per agent arrives with the agent engine
  return "DESCONECTADO";
}

export function charactersAt(location: LocationId): VillageCharacter[] {
  return VILLAGE_CHARACTERS.filter((c) => c.home === location);
}

export function findCharacter(id: CharacterId): VillageCharacter {
  const character = VILLAGE_CHARACTERS.find((c) => c.id === id);
  if (!character) throw new Error(`Unknown village character: ${id}`);
  return character;
}

export const STATUS_LABELS: Record<AgentStatus, string> = {
  DISPONIBLE: "Disponible",
  TRABAJANDO: "Trabajando",
  ESPERANDO_APROBACION: "Esperando aprobación",
  COMPLETANDO_TAREA: "Completando tarea",
  ERROR: "Error",
  DESCONECTADO: "Desconectado",
};
