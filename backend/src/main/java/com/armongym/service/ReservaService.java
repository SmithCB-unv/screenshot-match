package com.armongym.service;

import com.armongym.domain.*;
import com.armongym.dto.ApiDtos.ReservaVista;
import com.armongym.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
@Transactional
public class ReservaService {
    private final ReservaRepository reservas;
    private final ClaseRepository clases;
    private final UsuarioRepository usuarios;
    public ReservaService(ReservaRepository reservas,ClaseRepository clases,UsuarioRepository usuarios) { this.reservas=reservas;this.clases=clases;this.usuarios=usuarios; }
    private Usuario usuario(String correo) { return usuarios.findByCorreoIgnoreCase(correo).orElseThrow(()->new ReglaNegocioException("Usuario no encontrado")); }
    @Transactional(readOnly=true)
    public List<ReservaVista> listar(String correo) { return reservas.findByUsuarioId(usuario(correo).getId()).stream().map(ReservaVista::de).toList(); }
    public ReservaVista reservar(String correo,UUID claseId) {
        Usuario u=usuario(correo);
        Clase c=clases.findByIdForUpdate(claseId).orElseThrow(()->new ReglaNegocioException("La clase no existe"));
        if(reservas.existsByUsuarioIdAndClaseId(u.getId(),claseId)) throw new ReglaNegocioException("Ya tienes una reserva en esta clase");
        c.descontarCupo();
        return ReservaVista.de(reservas.saveAndFlush(new Reserva(u,c)));
    }
    public void cancelar(String correo,UUID id) {
        UUID uid=usuario(correo).getId();
        Reserva inicial=reservas.findByIdAndUsuarioId(id,uid).orElseThrow(()->new ReglaNegocioException("La reserva no existe"));
        Clase c=clases.findByIdForUpdate(inicial.getClase().getId()).orElseThrow(()->new ReglaNegocioException("La clase no existe"));
        Reserva r=reservas.findByIdAndUsuarioId(id,uid).orElseThrow(()->new ReglaNegocioException("La reserva no existe"));
        c.liberarCupo();
        reservas.delete(r);
    }
}
