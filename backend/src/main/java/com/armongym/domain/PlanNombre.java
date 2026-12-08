package com.armongym.domain;

public enum PlanNombre {
    BASICO("Básico", 80_000),
    PREMIUM("Premium", 120_000),
    VIP("VIP", 180_000);

    private final String nombre;
    private final long precioMensual;

    PlanNombre(String nombre, long precioMensual) {
        this.nombre = nombre;
        this.precioMensual = precioMensual;
    }

    public String getNombre() {
        return nombre;
    }

    public long getPrecioMensual() {
        return precioMensual;
    }
}
