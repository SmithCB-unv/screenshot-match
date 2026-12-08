package com.armongym.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "reservas", uniqueConstraints = @UniqueConstraint(name = "uk_reserva_usuario_clase", columnNames = {"usuario_id", "clase_id"}))
public class Reserva {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "clase_id", nullable = false)
    private Clase clase;

    @Column(nullable = false, updatable = false)
    private Instant fechaReserva;

    protected Reserva() {
    }

    public Reserva(Usuario usuario, Clase clase) {
        this.usuario = usuario;
        this.clase = clase;
        this.fechaReserva = Instant.now();
    }

    public UUID getId() { return id; }
    public Usuario getUsuario() { return usuario; }
    public Clase getClase() { return clase; }
    public Instant getFechaReserva() { return fechaReserva; }
}
