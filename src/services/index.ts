// Capa Service: clases de casos de uso con dependencias inyectadas.
import type { PlanNombre } from "@/domain/models";
import {
  authRepository, claseRepository, membresiaRepository, reservaRepository, rutinaRepository, usuarioRepository,
  type IAuthRepository, type IClaseRepository, type IMembresiaRepository, type IReservaRepository,
  type IRutinaRepository, type IUsuarioRepository, type EventoSesion, type ResultadoRegistro,
} from "@/repositories";
import { CalculadoraRenovacion } from "@/services/membresia.rules";

export class AuthService {
  constructor(private readonly auth: IAuthRepository) {}

  async registrar(nombre: string, correo: string, password: string, redirectUrl: string): Promise<ResultadoRegistro> {
    try {
      const resultado = await this.auth.registrar(nombre, correo, password, redirectUrl);
      if (resultado.usuarioExistente) throw new Error("Este correo ya está registrado");
      return resultado;
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : "No fue posible registrar la cuenta";
      if (/registered|exists|ya está registrado/i.test(mensaje)) throw new Error("Este correo ya está registrado");
      throw new Error(mensaje);
    }
  }

  async iniciarSesion(correo: string, password: string): Promise<void> {
    try {
      await this.auth.iniciarSesion(correo, password);
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : "";
      throw new Error(/confirm/i.test(mensaje) ? "Confirma tu correo antes de ingresar" : "Correo o contraseña incorrectos");
    }
  }

  recuperarContrasena(correo: string, redirectUrl: string): Promise<void> {
    return this.auth.recuperarContrasena(correo, redirectUrl);
  }

  actualizarContrasena(password: string): Promise<void> {
    return this.auth.actualizarContrasena(password);
  }

  cerrarSesion(): Promise<void> {
    return this.auth.cerrarSesion();
  }

  obtenerUsuarioId(): Promise<string | null> {
    return this.auth.obtenerUsuarioId();
  }

  suscribirseCambios(callback: (evento: EventoSesion) => void): () => void {
    return this.auth.suscribirseCambios(callback);
  }
}

export class UsuarioService {
  constructor(private readonly usuarios: IUsuarioRepository) {}

  consultar() {
    return this.usuarios.findMe();
  }

  actualizar(nombre: string, telefono: string | null) {
    return this.usuarios.update(nombre, telefono);
  }
}

export class MembresiaService {
  constructor(
    private readonly membresias: IMembresiaRepository,
    private readonly calculadora = new CalculadoraRenovacion(),
  ) {}

  consultar() {
    return this.membresias.findMine();
  }

  simularRenovacion(plan: PlanNombre, meses: number, fechaFinActual: string | null, hoy: Date = new Date()) {
    return this.calculadora.calcular(plan, meses, fechaFinActual, hoy);
  }

  renovar(plan: PlanNombre, meses: number) {
    return this.membresias.renovar(plan, meses);
  }
}

export class ClaseService {
  constructor(private readonly clases: IClaseRepository) {}

  listarProximas() {
    return this.clases.findUpcoming();
  }
}

export class ReservaService {
  constructor(private readonly reservas: IReservaRepository) {}

  listar() {
    return this.reservas.findMine();
  }

  reservar(claseId: string) {
    return this.reservas.reservar(claseId);
  }

  cancelar(reservaId: string) {
    return this.reservas.cancelar(reservaId);
  }
}

export class RutinaService {
  constructor(private readonly rutinas: IRutinaRepository) {}

  listar() {
    return this.rutinas.findMine();
  }
}

// Instancias usadas por los controladores (rutas) de la aplicación web.
export const authService = new AuthService(authRepository);
export const usuarioService = new UsuarioService(usuarioRepository);
export const membresiaService = new MembresiaService(membresiaRepository);
export const claseService = new ClaseService(claseRepository);
export const reservaService = new ReservaService(reservaRepository);
export const rutinaService = new RutinaService(rutinaRepository);
