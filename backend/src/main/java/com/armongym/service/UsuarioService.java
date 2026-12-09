package com.armongym.service;

import com.armongym.domain.*;
import com.armongym.dto.ApiDtos.*;
import com.armongym.repository.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class UsuarioService {
    private final UsuarioRepository usuarios;
    private final RutinaRepository rutinas;
    private final PasswordEncoder passwords;
    public UsuarioService(UsuarioRepository usuarios,RutinaRepository rutinas,PasswordEncoder passwords) { this.usuarios=usuarios;this.rutinas=rutinas;this.passwords=passwords; }
    public Perfil registrar(Registro r) {
        String correo=r.correo().trim().toLowerCase(java.util.Locale.ROOT);
        if(usuarios.existsByCorreoIgnoreCase(correo)) throw new ReglaNegocioException("Este correo ya está registrado");
        Usuario u=usuarios.save(new Usuario(r.nombre().trim(),correo,null,passwords.encode(r.password())));
        rutinas.save(new Rutina(u,"Full Body","Sentadilla",4,12,"Técnica controlada"));
        return Perfil.de(u);
    }
    @Transactional(readOnly=true)
    public Perfil consultar(String correo) { return Perfil.de(obtener(correo)); }
    public Perfil actualizar(String correo,PerfilEdicion r) { Usuario u=obtener(correo);u.actualizar(r.nombre().trim(),r.telefono());return Perfil.de(u); }
    public Usuario obtener(String correo) { return usuarios.findByCorreoIgnoreCase(correo).orElseThrow(()->new ReglaNegocioException("Usuario no encontrado")); }
}
