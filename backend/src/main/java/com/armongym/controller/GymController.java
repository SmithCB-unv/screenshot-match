package com.armongym.controller;

import com.armongym.dto.ApiDtos.*;
import com.armongym.service.*;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.*;

@RestController
public class GymController {
    private final UsuarioService usuarios;
    private final MembresiaService membresias;
    private final ClaseService clases;
    private final ReservaService reservas;
    private final RutinaService rutinas;
    public GymController(UsuarioService usuarios,MembresiaService membresias,ClaseService clases,ReservaService reservas,RutinaService rutinas) { this.usuarios=usuarios;this.membresias=membresias;this.clases=clases;this.reservas=reservas;this.rutinas=rutinas; }
    @GetMapping({"/","/api/health"}) public Map<String,String> health() { return Map.of("aplicacion","ArmonGym","estado","OK","documentacion","README.md"); }
    @PostMapping("/api/auth/registro") @ResponseStatus(HttpStatus.CREATED) public Perfil registro(@Valid @RequestBody Registro r) { return usuarios.registrar(r); }
    @GetMapping("/api/usuarios/me") public Perfil perfil(Principal p) { return usuarios.consultar(p.getName()); }
    @PutMapping("/api/usuarios/me") public Perfil actualizar(Principal p,@Valid @RequestBody PerfilEdicion r) { return usuarios.actualizar(p.getName(),r); }
    @GetMapping("/api/clases") public List<ClaseVista> clases() { return clases.listar(); }
    @GetMapping("/api/membresias/me") public ResponseEntity<MembresiaVista> membresia(Principal p) { var m=membresias.consultar(p.getName());return m==null?ResponseEntity.noContent().build():ResponseEntity.ok(m); }
    @PostMapping("/api/membresias/simulacion") public Simulacion simular(Principal p,@Valid @RequestBody Renovacion r) { return membresias.simular(p.getName(),r); }
    @PostMapping("/api/membresias/renovacion") public MembresiaVista renovar(Principal p,@Valid @RequestBody Renovacion r) { return membresias.renovar(p.getName(),r); }
    @GetMapping("/api/reservas") public List<ReservaVista> reservas(Principal p) { return reservas.listar(p.getName()); }
    @PostMapping("/api/reservas") @ResponseStatus(HttpStatus.CREATED) public ReservaVista reservar(Principal p,@Valid @RequestBody Reservar r) { return reservas.reservar(p.getName(),r.claseId()); }
    @DeleteMapping("/api/reservas/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void cancelar(Principal p,@PathVariable UUID id) { reservas.cancelar(p.getName(),id); }
    @GetMapping("/api/rutinas/me") public List<RutinaVista> rutinas(Principal p) { return rutinas.listar(p.getName()); }
}
