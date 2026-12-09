package com.armongym.config;

import com.armongym.domain.Clase;
import com.armongym.repository.ClaseRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import java.time.*;
import java.util.List;

@Component
@ConditionalOnProperty(name="app.seed.enabled",havingValue="true")
public class DemoData implements CommandLineRunner {
    private final ClaseRepository clases;
    public DemoData(ClaseRepository clases) { this.clases=clases; }
    @Override public void run(String... args) {
        if(clases.count()>0) return;
        LocalDate fecha=LocalDate.now().plusDays(1);
        clases.saveAll(List.of(new Clase("Yoga","Laura Gómez",fecha,LocalTime.of(8,0),20,2),new Clase("Spinning","Carlos Ruiz",fecha,LocalTime.of(18,0),15,15),new Clase("Crossfit","Ana López",fecha.plusDays(1),LocalTime.of(9,0),12,0)));
    }
}
