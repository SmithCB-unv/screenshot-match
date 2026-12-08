// Ejecutar con: npm run demo (no requiere variables de entorno ni base de datos).
import { Clase, Membresia, Rutina, Usuario } from "@/domain/models";
import {
  InMemoryClaseRepository, InMemoryMembresiaRepository, InMemoryReservaRepository,
  InMemoryRutinaRepository, InMemoryUsuarioRepository,
} from "@/repositories/memory";
import { ClaseService, MembresiaService, ReservaService, RutinaService, UsuarioService } from "@/services";
import { CalculadoraRenovacion, formatoCOP } from "@/services/membresia.rules";

const usuario = new Usuario("usuario-demo", "Juan Pérez", "juan@example.com", "300 123 4567", new Date().toISOString());
const membresia = new Membresia("membresia-demo", usuario.id, "Premium", "2026-01-01", "2026-12-31");
const yoga = new Clase("clase-yoga", "Yoga", "Laura Gómez", "2026-12-20", "08:00", 20, 2);
const spinning = new Clase("clase-spinning", "Spinning", "Carlos Ruiz", "2026-12-20", "18:00", 15, 15);
const rutinas = [new Rutina("rutina-demo", usuario.id, "Full Body", "Sentadilla", 4, 12, "Técnica controlada")];

const calculadora = new CalculadoraRenovacion();
const claseRepository = new InMemoryClaseRepository([yoga, spinning]);
const reservaRepository = new InMemoryReservaRepository(usuario.id, claseRepository);
const membresiaRepository = new InMemoryMembresiaRepository(
  membresia,
  (plan, meses, fechaFin) => calculadora.calcular(plan, meses, fechaFin).nuevaFechaFin,
);

const usuarios = new UsuarioService(new InMemoryUsuarioRepository(usuario));
const membresias = new MembresiaService(membresiaRepository, calculadora);
const clases = new ClaseService(claseRepository);
const reservas = new ReservaService(reservaRepository);
const rutinaService = new RutinaService(new InMemoryRutinaRepository(rutinas));

const perfil = await usuarios.consultar();
console.log(`\nArmonGym — demostración orientada a objetos\nUsuario: ${perfil.nombre}`);
console.log(`Membresía: ${membresia.plan} (${membresia.estado()})`);
console.log(`Clases disponibles: ${(await clases.listarProximas()).map((c) => c.nombre).join(", ")}`);

const simulacion = membresias.simularRenovacion("VIP", 12, membresia.fechaFin, new Date(2026, 11, 8));
console.log(`Renovación VIP por 12 meses: ${formatoCOP(simulacion.costo)}; vence ${simulacion.nuevaFechaFin}`);

await reservas.reservar(yoga.id);
console.log(`Reserva creada para ${yoga.nombre}. Cupos restantes: ${yoga.cuposDisponibles}`);

try {
  await reservas.reservar(yoga.id);
} catch (error) {
  console.log(`Regla de duplicado: ${error instanceof Error ? error.message : "reserva rechazada"}`);
}

const [reserva] = await reservas.listar();
if (reserva) await reservas.cancelar(reserva.id);
console.log(`Reserva cancelada. Cupos liberados: ${yoga.cuposDisponibles}`);
console.log(`Ejercicios en la rutina: ${(await rutinaService.listar()).length}\n`);
