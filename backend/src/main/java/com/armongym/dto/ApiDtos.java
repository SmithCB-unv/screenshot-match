package com.armongym.dto;

import com.armongym.domain.*;
import jakarta.validation.constraints.*;
import java.time.*;
import java.util.UUID;

public final class ApiDtos {
    private ApiDtos() {}
    public record Registro(@NotBlank @Size(min=3,max=100) String nombre, @NotBlank @Email @Size(max=160) String correo, @NotBlank @Size(min=8,max=72) String password) {}
    public record PerfilEdicion(@NotBlank @Size(min=3,max=100) String nombre, @Pattern(regexp="^[0-9+\\s-]{7,15}$") String telefono) {}
    public record Renovacion(@NotNull PlanNombre plan, int meses) {}
    public record Reservar(@NotNull UUID claseId) {}
    public record Perfil(UUID id, String nombre, String correo, String telefono, Instant createdAt) {
        public static Perfil de(Usuario u) { return new Perfil(u.getId(),u.getNombre(),u.getCorreo(),u.getTelefono(),u.getCreatedAt()); }
    }
    public record MembresiaVista(UUID id, PlanNombre plan, LocalDate fechaInicio, LocalDate fechaFin, EstadoMembresia estado, long diasRestantes) {
        public static MembresiaVista de(Membresia m) { LocalDate hoy=LocalDate.now(); return new MembresiaVista(m.getId(),m.getPlan(),m.getFechaInicio(),m.getFechaFin(),m.estado(hoy),m.diasRestantes(hoy)); }
    }
    public record ClaseVista(UUID id, String nombre, String instructor, LocalDate fecha, LocalTime hora, int capacidadMaxima, int cuposDisponibles) {
        public static ClaseVista de(Clase c) { return new ClaseVista(c.getId(),c.getNombre(),c.getInstructor(),c.getFecha(),c.getHora(),c.getCapacidadMaxima(),c.getCuposDisponibles()); }
    }
    public record ReservaVista(UUID id, ClaseVista clase, Instant fechaReserva) {
        public static ReservaVista de(Reserva r) { return new ReservaVista(r.getId(),ClaseVista.de(r.getClase()),r.getFechaReserva()); }
    }
    public record RutinaVista(UUID id, String nombreRutina, String ejercicio, int series, int repeticiones, String observaciones) {
        public static RutinaVista de(Rutina r) { return new RutinaVista(r.getId(),r.getNombreRutina(),r.getEjercicio(),r.getSeries(),r.getRepeticiones(),r.getObservaciones()); }
    }
    public record Simulacion(long bruto, double descuento, long costo, LocalDate nuevaFechaFin) {}
}
