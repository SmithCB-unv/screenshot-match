package com.armongym.service;

import com.armongym.dto.ApiDtos.ClaseVista;
import com.armongym.repository.ClaseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional(readOnly=true)
public class ClaseService {
    private final ClaseRepository clases;
    public ClaseService(ClaseRepository clases) { this.clases=clases; }
    public List<ClaseVista> listar() { return clases.findByFechaGreaterThanEqualOrderByFechaAscHoraAsc(LocalDate.now()).stream().map(ClaseVista::de).toList(); }
}
