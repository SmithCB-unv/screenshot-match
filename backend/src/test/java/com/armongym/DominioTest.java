package com.armongym;

import com.armongym.domain.*;
import com.armongym.service.CalculadoraRenovacion;
import org.junit.jupiter.api.Test;
import java.time.LocalDate;
import static org.assertj.core.api.Assertions.*;

class DominioTest {
    final LocalDate hoy=LocalDate.of(2026,1,15);
    final CalculadoraRenovacion calculadora=new CalculadoraRenovacion();
    @Test void activaSeExtiendeDesdeSuFin() {
        assertThat(calculadora.calcular(PlanNombre.BASICO,1,LocalDate.of(2026,1,20),hoy).nuevaFechaFin()).isEqualTo(LocalDate.of(2026,2,20));
    }
    @Test void vencidaSeExtiendeDesdeHoy() {
        assertThat(calculadora.calcular(PlanNombre.PREMIUM,3,LocalDate.of(2025,12,1),hoy).nuevaFechaFin()).isEqualTo(LocalDate.of(2026,4,15));
    }
    @Test void estadoYDiasSonCalculados() {
        Usuario u=new Usuario("Juan","juan@example.com",null,"hash-demo");
        Membresia m=new Membresia(u,PlanNombre.BASICO,LocalDate.of(2026,1,1),LocalDate.of(2026,1,25));
        assertThat(m.estado(hoy)).isEqualTo(EstadoMembresia.ACTIVA);
        assertThat(m.diasRestantes(hoy)).isEqualTo(10);
        assertThat(m.estado(LocalDate.of(2026,1,26))).isEqualTo(EstadoMembresia.VENCIDA);
    }
}
