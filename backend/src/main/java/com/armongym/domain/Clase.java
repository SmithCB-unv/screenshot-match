package com.armongym.domain;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "clases")
public class Clase {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String nombre;

    @Column(nullable = false)
    private String instructor;

    @Column(nullable = false)
    private LocalDate fecha;

    @Column(nullable = false)
    private LocalTime hora;

    @Column(nullable = false)
    private int capacidadMaxima;

    @Column(nullable = false)
    private int cuposDisponibles;

    protected Clase() {
    }

    public Clase(String nombre, String instructor, LocalDate fecha, LocalTime hora, int capacidadMaxima, int cuposDisponibles) {
        if (capacidadMaxima <= 0 || cuposDisponibles < 0 || cuposDisponibles > capacidadMaxima) {
            throw new ReglaNegocioException("La capacidad o los cupos son inválidos");
        }
        this.nombre = nombre;
        this.instructor = instructor;
        this.fecha = fecha;
        this.hora = hora;
        this.capacidadMaxima = capacidadMaxima;
        this.cuposDisponibles = cuposDisponibles;
    }

    public boolean tieneCupos() {
        return cuposDisponibles > 0;
    }

    public void descontarCupo() {
        if (!tieneCupos()) throw new ReglaNegocioException("No hay cupos disponibles");
        cuposDisponibles--;
    }

    public void liberarCupo() {
        if (cuposDisponibles >= capacidadMaxima) throw new ReglaNegocioException("La clase ya tiene todos sus cupos libres");
        cuposDisponibles++;
    }

    public UUID getId() { return id; }
    public String getNombre() { return nombre; }
    public String getInstructor() { return instructor; }
    public LocalDate getFecha() { return fecha; }
    public LocalTime getHora() { return hora; }
    public int getCapacidadMaxima() { return capacidadMaxima; }
    public int getCuposDisponibles() { return cuposDisponibles; }
}
