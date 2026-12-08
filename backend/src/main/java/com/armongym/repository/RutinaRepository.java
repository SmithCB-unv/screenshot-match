package com.armongym.repository;

import com.armongym.domain.Rutina;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface RutinaRepository extends JpaRepository<Rutina, UUID> {
    List<Rutina> findByUsuarioId(UUID usuarioId);
}
