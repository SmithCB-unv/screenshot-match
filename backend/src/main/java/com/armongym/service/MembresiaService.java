package com.armongym.service;

import com.armongym.domain.*;
import com.armongym.dto.ApiDtos.*;
import com.armongym.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;

@Service
@Transactional
public class MembresiaService {
    private final MembresiaRepository membresias;
    private final UsuarioRepository usuarios;
    private final CalculadoraRenovacion calculadora;
    public MembresiaService(MembresiaRepository membresias,UsuarioRepository usuarios,CalculadoraRenovacion calculadora) { this.membresias=membresias;this.usuarios=usuarios;this.calculadora=calculadora; }
    private Usuario usuario(String correo) { return usuarios.findByCorreoIgnoreCase(correo).orElseThrow(()->new ReglaNegocioException("Usuario no encontrado")); }
    @Transactional(readOnly=true)
    public MembresiaVista consultar(String correo) { return membresias.findFirstByUsuarioIdOrderByFechaFinDesc(usuario(correo).getId()).map(MembresiaVista::de).orElse(null); }
    @Transactional(readOnly=true)
    public Simulacion simular(String correo,Renovacion r) { LocalDate fin=membresias.findFirstByUsuarioIdOrderByFechaFinDesc(usuario(correo).getId()).map(Membresia::getFechaFin).orElse(null);return calculadora.calcular(r.plan(),r.meses(),fin,LocalDate.now()); }
    public MembresiaVista renovar(String correo,Renovacion r) {
        Usuario u=usuarios.findByIdForUpdate(usuario(correo).getId()).orElseThrow(()->new ReglaNegocioException("Usuario no encontrado"));
        LocalDate hoy=LocalDate.now();
        Membresia m=membresias.findFirstByUsuarioIdOrderByFechaFinDesc(u.getId()).orElse(null);
        calculadora.calcular(r.plan(),r.meses(),m==null?null:m.getFechaFin(),hoy);
        if(m==null) m=new Membresia(u,r.plan(),hoy,hoy.plusMonths(r.meses()));
        else m.renovar(r.plan(),r.meses(),hoy);
        return MembresiaVista.de(membresias.save(m));
    }
}
