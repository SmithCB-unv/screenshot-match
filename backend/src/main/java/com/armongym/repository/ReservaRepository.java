package com.armongym.repository;

import com.armongym.domain.Reserva;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ReservaRepository extends JpaRepository<Reserva, UUID> {
    @Query("select r from Reserva r join fetch r.clase c where r.usuario.id = :usuarioId order by c.fecha, c.hora")
    List<Reserva> findByUsuarioId(@Param("usuarioId") UUID usuarioId);

    boolean existsByUsuarioIdAndClaseId(UUID usuarioId, UUID claseId);
    Optional<Reserva> findByIdAndUsuarioId(UUID id, UUID usuarioId);
}
