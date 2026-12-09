package com.armongym.service;

import com.armongym.domain.*;
import com.armongym.dto.ApiDtos.Simulacion;
import org.springframework.stereotype.Component;
import java.time.LocalDate;
import java.util.Map;

@Component
public class CalculadoraRenovacion {
    private static final Map<Integer,Integer> DESCUENTOS=Map.of(1,0,3,5,6,10,12,15);
    public Simulacion calcular(PlanNombre plan, int meses, LocalDate fechaFin, LocalDate hoy) {
        Integer porcentaje=DESCUENTOS.get(meses);
        if(porcentaje==null) throw new ReglaNegocioException("Duración inválida: debe ser 1, 3, 6 o 12 meses");
        long bruto=plan.getPrecioMensual()*meses;
        LocalDate base=fechaFin!=null && fechaFin.isAfter(hoy)?fechaFin:hoy;
        return new Simulacion(bruto,porcentaje/100.0,bruto*(100-porcentaje)/100,base.plusMonths(meses));
    }
}
