package com.armongym.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "usuarios", uniqueConstraints = @UniqueConstraint(name = "uk_usuario_correo", columnNames = "correo"))
public class Usuario {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 100)
    private String nombre;

    @Column(nullable = false, length = 160)
    private String correo;

    @Column(length = 20)
    private String telefono;

    @Column(nullable = false, length = 100)
    private String passwordHash;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    protected Usuario() {
    }

    public Usuario(String nombre, String correo, String telefono, String passwordHash) {
        this.nombre = nombre;
        this.correo = correo.toLowerCase();
        this.telefono = telefono;
        this.passwordHash = passwordHash;
    }

    @PrePersist
    void alCrear() {
        if (createdAt == null) createdAt = Instant.now();
    }

    public void actualizar(String nombre, String telefono) {
        this.nombre = nombre;
        this.telefono = telefono;
    }

    public UUID getId() { return id; }
    public String getNombre() { return nombre; }
    public String getCorreo() { return correo; }
    public String getTelefono() { return telefono; }
    public String getPasswordHash() { return passwordHash; }
    public Instant getCreatedAt() { return createdAt; }
}
