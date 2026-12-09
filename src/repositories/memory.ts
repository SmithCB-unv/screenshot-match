// Adaptadores en memoria para ejecutar y probar la POO sin una base de datos.
import { Clase, Membresia, Reserva, Rutina, Usuario, type PlanNombre } from "@/domain/models";
import type {
  IClaseRepository, IMembresiaRepository, IReservaRepository, IRutinaRepository, IUsuarioRepository,
} from "@/repositories";

export class InMemoryUsuarioRepository implements IUsuarioRepository {
  constructor(private readonly usuario: Usuario) {}

  async findMe(): Promise<Usuario> {
    return this.usuario;
  }

  async update(nombre: string, telefono: string | null): Promise<void> {
    this.usuario.nombre = nombre;
    this.usuario.telefono = telefono;
  }
}

export class InMemoryMembresiaRepository implements IMembresiaRepository {
  constructor(
    private membresia: Membresia,
    private readonly calcularNuevaFecha: (plan: PlanNombre, meses: number, fechaFin: string) => string,
  ) {}

  async findMine(): Promise<Membresia> {
    return this.membresia;
  }

  async renovar(plan: PlanNombre, meses: number): Promise<string> {
    const fechaFin = this.calcularNuevaFecha(plan, meses, this.membresia.fechaFin);
    this.membresia = new Membresia(this.membresia.id, this.membresia.usuarioId, plan, this.membresia.fechaInicio, fechaFin);
    return fechaFin;
  }
}

export class InMemoryClaseRepository implements IClaseRepository {
  constructor(private readonly clases: Clase[]) {}

  async findUpcoming(): Promise<Clase[]> {
    return [...this.clases].sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
  }

  async findById(id: string): Promise<Clase> {
    const clase = this.clases.find((c) => c.id === id);
    if (!clase) throw new Error("La clase no existe");
    return clase;
  }
}

export class InMemoryReservaRepository implements IReservaRepository {
  private readonly reservas: Reserva[] = [];
  private secuencia = 1;

  constructor(private readonly usuarioId: string, private readonly clases: InMemoryClaseRepository) {}

  async findMine(): Promise<Reserva[]> {
    return [...this.reservas].sort((a, b) => (a.clase.fecha + a.clase.hora).localeCompare(b.clase.fecha + b.clase.hora));
  }

  async reservar(claseId: string): Promise<void> {
    if (this.reservas.some((r) => r.clase.id === claseId)) throw new Error("Ya tienes una reserva en esta clase");
    const clase = await this.clases.findById(claseId);
    clase.descontarCupo();
    this.reservas.push(new Reserva(`reserva-${this.secuencia++}`, this.usuarioId, clase, new Date().toISOString()));
  }

  async cancelar(reservaId: string): Promise<void> {
    const indice = this.reservas.findIndex((r) => r.id === reservaId);
    if (indice < 0) throw new Error("La reserva no existe");
    const reserva = this.reservas[indice];
    if (!reserva) throw new Error("La reserva no existe");
    reserva.clase.liberarCupo();
    this.reservas.splice(indice, 1);
  }
}

export class InMemoryRutinaRepository implements IRutinaRepository {
  constructor(private readonly rutinas: Rutina[]) {}

  async findMine(): Promise<Rutina[]> {
    return [...this.rutinas];
  }
}
