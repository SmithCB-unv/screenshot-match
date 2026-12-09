package com.armongym.service;

import com.armongym.domain.ReglaNegocioException;
import com.armongym.dto.ApiDtos.RutinaVista;
import com.armongym.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional(readOnly=true)
public class RutinaService {
    private final RutinaRepository rutinas;
    private final UsuarioRepository usuarios;
    public RutinaService(RutinaRepository rutinas,UsuarioRepository usuarios) { this.rutinas=rutinas;this.usuarios=usuarios; }
    public List<RutinaVista> listar(String correo) { var u=usuarios.findByCorreoIgnoreCase(correo).orElseThrow(()->new ReglaNegocioException("Usuario no encontrado"));return rutinas.findByUsuarioId(u.getId()).stream().map(RutinaVista::de).toList(); }
}
