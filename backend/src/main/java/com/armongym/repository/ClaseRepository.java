package com.armongym.repository;

import com.armongym.domain.Clase;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ClaseRepository extends JpaRepository<Clase, UUID> {
    List<Clase> findByFechaGreaterThanEqualOrderByFechaAscHoraAsc(LocalDate fecha);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Clase c where c.id = :id")
    Optional<Clase> findByIdForUpdate(@Param("id") UUID id);
}
