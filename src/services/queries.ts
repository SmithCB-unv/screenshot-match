// Capa Service: orquesta repositorios y expone casos de uso a la UI (controllers = rutas).
import { queryOptions } from "@tanstack/react-query";
import {
  ClaseRepository, MembresiaRepository, ReservaRepository, RutinaRepository, UsuarioRepository,
} from "@/repositories";

export const perfilQuery = queryOptions({ queryKey: ["perfil"], queryFn: UsuarioRepository.findMe });
export const membresiaQuery = queryOptions({ queryKey: ["membresia"], queryFn: MembresiaRepository.findMine });
export const clasesQuery = queryOptions({ queryKey: ["clases"], queryFn: ClaseRepository.findUpcoming });
export const reservasQuery = queryOptions({ queryKey: ["reservas"], queryFn: ReservaRepository.findMine });
export const rutinaQuery = queryOptions({ queryKey: ["rutina"], queryFn: RutinaRepository.findMine });
