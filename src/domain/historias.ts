export type EstadoHU = "Pendiente" | "En Desarrollo" | "Completada";

export interface HistoriaUsuario {
  id: string;
  titulo: string;
  descripcion: string;
  funcionalidad: string;
  criterios: string[];
  estado: EstadoHU;
  evidencia: { ruta: string; texto: string };
}

export const HISTORIAS: HistoriaUsuario[] = [
  { id: "HU-001", titulo: "Registro de Usuario", descripcion: "Como visitante quiero registrarme para acceder a los servicios del gimnasio.",
    funcionalidad: "Formulario con nombre, correo y contraseña validado con Zod; alta automática de perfil, membresía Básica y rutina.",
    criterios: ["Campos obligatorios", "Correo válido", "Contraseña ≥ 8 caracteres", "Correo duplicado rechazado"], estado: "Completada",
    evidencia: { ruta: "/auth?modo=registro", texto: "Pantalla de registro" } },
  { id: "HU-002", titulo: "Inicio de Sesión", descripcion: "Como usuario quiero iniciar y cerrar sesión, y recuperar mi contraseña.",
    funcionalidad: "Login con correo/contraseña, cierre de sesión en el menú y recuperación por correo.",
    criterios: ["Credenciales válidas acceden al panel", "Error con credenciales inválidas", "Enlace de recuperación por correo"], estado: "Completada",
    evidencia: { ruta: "/auth", texto: "Pantalla de inicio de sesión" } },
  { id: "HU-003", titulo: "Actualizar Perfil", descripcion: "Como usuario quiero consultar y editar mi nombre y teléfono.",
    funcionalidad: "Vista de datos personales con formulario de edición y mensaje de confirmación.",
    criterios: ["Muestra datos actuales", "Valida nombre y teléfono", "Confirma la actualización"], estado: "Completada",
    evidencia: { ruta: "/perfil", texto: "Mi perfil" } },
  { id: "HU-004", titulo: "Consultar Membresía", descripcion: "Como usuario quiero ver el estado de mi membresía.",
    funcionalidad: "Plan, estado (badge Activa/Vencida), fechas y días restantes.",
    criterios: ["Muestra plan y fechas", "Estado calculado por fecha", "Días restantes correctos"], estado: "Completada",
    evidencia: { ruta: "/membresia", texto: "Mi Membresía" } },
  { id: "HU-005", titulo: "Simular Renovación", descripcion: "Como usuario quiero simular la renovación de mi plan.",
    funcionalidad: "Selección de plan y duración, costo estimado con descuento y nueva fecha de vencimiento. Sin pagos reales.",
    criterios: ["Seleccionar plan", "Ver costo estimado", "Calcular nueva fecha de vencimiento"], estado: "Completada",
    evidencia: { ruta: "/membresia", texto: "Simulador de renovación" } },
  { id: "HU-006", titulo: "Consultar Clases", descripcion: "Como usuario quiero ver las clases grupales disponibles.",
    funcionalidad: "Vista de tarjetas y vista calendario con instructor, fecha, hora y cupos.",
    criterios: ["Vista tarjetas", "Vista calendario", "Cupos visibles"], estado: "Completada",
    evidencia: { ruta: "/clases", texto: "Clases grupales" } },
  { id: "HU-007", titulo: "Reservar Clase", descripcion: "Como usuario quiero reservar un cupo en una clase.",
    funcionalidad: "Reserva transaccional que descuenta cupos y evita sobrecupos y duplicados.",
    criterios: ["Descuenta cupo", "Impide reservar sin cupos", "Muestra confirmación"], estado: "Completada",
    evidencia: { ruta: "/clases", texto: "Botón Reservar" } },
  { id: "HU-008", titulo: "Cancelar Reserva", descripcion: "Como usuario quiero cancelar una reserva activa.",
    funcionalidad: "Sección Mis Reservas con confirmación; al cancelar se libera el cupo.",
    criterios: ["Lista reservas activas", "Cancela con confirmación", "Libera cupo y actualiza disponibilidad"], estado: "Completada",
    evidencia: { ruta: "/reservas", texto: "Mis Reservas" } },
  { id: "HU-009", titulo: "Consultar Rutina", descripcion: "Como usuario quiero ver mi rutina de entrenamiento.",
    funcionalidad: "Tabla por rutina con ejercicio, series, repeticiones y observaciones; mensaje si no hay rutina.",
    criterios: ["Muestra ejercicios", "Mensaje 'No tienes rutinas asignadas actualmente' si está vacía"], estado: "Completada",
    evidencia: { ruta: "/rutina", texto: "Mi Rutina" } },
];

export const FUNCIONALIDADES = [
  "Registro con validación", "Inicio/cierre de sesión", "Recuperación de contraseña", "Edición de perfil",
  "Consulta de membresía", "Simulación de renovación", "Clases en tarjetas", "Clases en calendario",
  "Reserva con control de cupos", "Cancelación con liberación de cupo", "Rutinas", "Dashboard resumen",
];
