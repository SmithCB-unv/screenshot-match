package com.armongym.domain;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Entity
@Table(name = "membresias")
public class Membresia {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private PlanNombre plan;

    @Column(nullable = false)
    private LocalDate fechaInicio;

    @Column(nullable = false)
    private LocalDate fechaFin;

    protected Membresia() {
    }

    public Membresia(Usuario usuario, PlanNombre plan, LocalDate fechaInicio, LocalDate fechaFin) {
        if (fechaFin.isBefore(fechaInicio)) throw new ReglaNegocioException("La fecha final debe ser posterior al inicio");
        this.usuario = usuario;
        this.plan = plan;
        this.fechaInicio = fechaInicio;
        this.fechaFin = fechaFin;
    }

    public EstadoMembresia estado(LocalDate hoy) {
        return fechaFin.isBefore(hoy) ? EstadoMembresia.VENCIDA : EstadoMembresia.ACTIVA;
    }

    public long diasRestantes(LocalDate hoy) {
        return Math.max(0, ChronoUnit.DAYS.between(hoy, fechaFin));
    }

    public void renovar(PlanNombre nuevoPlan, int meses, LocalDate hoy) {
        LocalDate base = fechaFin.isAfter(hoy) ? fechaFin : hoy;
        this.plan = nuevoPlan;
        this.fechaFin = base.plusMonths(meses);
    }

    public UUID getId() { return id; }
    public Usuario getUsuario() { return usuario; }
    public PlanNombre getPlan() { return plan; }
    public LocalDate getFechaInicio() { return fechaInicio; }
    public LocalDate getFechaFin() { return fechaFin; }
}
