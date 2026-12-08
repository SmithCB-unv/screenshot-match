// Consultas de lectura expuestas a los controladores mediante una clase de servicio.
import { queryOptions } from "@tanstack/react-query";
import {
  claseService, membresiaService, reservaService, rutinaService, usuarioService,
  type ClaseService, type MembresiaService, type ReservaService, type RutinaService, type UsuarioService,
} from "@/services";

export class ConsultasGym {
  constructor(
    private readonly usuarios: UsuarioService,
    private readonly membresias: MembresiaService,
    private readonly clases: ClaseService,
    private readonly reservas: ReservaService,
    private readonly rutinas: RutinaService,
  ) {}

  perfil() {
    return queryOptions({ queryKey: ["perfil"], queryFn: () => this.usuarios.consultar() });
  }

  membresia() {
    return queryOptions({ queryKey: ["membresia"], queryFn: () => this.membresias.consultar() });
  }

  clases() {
    return queryOptions({ queryKey: ["clases"], queryFn: () => this.clases.listarProximas() });
  }

  reservas() {
    return queryOptions({ queryKey: ["reservas"], queryFn: () => this.reservas.listar() });
  }

  rutina() {
    return queryOptions({ queryKey: ["rutina"], queryFn: () => this.rutinas.listar() });
  }
}

const consultas = new ConsultasGym(usuarioService, membresiaService, claseService, reservaService, rutinaService);
export const perfilQuery = consultas.perfil();
export const membresiaQuery = consultas.membresia();
export const clasesQuery = consultas.clases();
export const reservasQuery = consultas.reservas();
export const rutinaQuery = consultas.rutina();
