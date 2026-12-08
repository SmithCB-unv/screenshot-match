package com.armongym.repository;

import com.armongym.domain.Membresia;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface MembresiaRepository extends JpaRepository<Membresia, UUID> {
    Optional<Membresia> findFirstByUsuarioIdOrderByFechaFinDesc(UUID usuarioId);
}
