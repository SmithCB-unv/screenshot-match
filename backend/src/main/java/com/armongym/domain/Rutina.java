package com.armongym.domain;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "rutinas")
public class Rutina {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @Column(nullable = false)
    private String nombreRutina;

    @Column(nullable = false)
    private String ejercicio;

    @Column(nullable = false)
    private int series;

    @Column(nullable = false)
    private int repeticiones;

    @Column(length = 500)
    private String observaciones;

    protected Rutina() {
    }

    public Rutina(Usuario usuario, String nombreRutina, String ejercicio, int series, int repeticiones, String observaciones) {
        if (series <= 0 || repeticiones <= 0) throw new ReglaNegocioException("Series y repeticiones deben ser positivas");
        this.usuario = usuario;
        this.nombreRutina = nombreRutina;
        this.ejercicio = ejercicio;
        this.series = series;
        this.repeticiones = repeticiones;
        this.observaciones = observaciones;
    }

    public UUID getId() { return id; }
    public Usuario getUsuario() { return usuario; }
    public String getNombreRutina() { return nombreRutina; }
    public String getEjercicio() { return ejercicio; }
    public int getSeries() { return series; }
    public int getRepeticiones() { return repeticiones; }
    public String getObservaciones() { return observaciones; }
}
