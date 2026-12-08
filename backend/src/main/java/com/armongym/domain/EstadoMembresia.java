package com.armongym.domain;

public enum EstadoMembresia {
    ACTIVA("Activa"),
    VENCIDA("Vencida");

    private final String nombre;

    EstadoMembresia(String nombre) {
        this.nombre = nombre;
    }

    public String getNombre() {
        return nombre;
    }
}
