package com.armongym;

import com.armongym.domain.*;
import com.armongym.repository.ClaseRepository;
import com.armongym.service.ReservaService;
import com.fasterxml.jackson.databind.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import static org.assertj.core.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class GymApiTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired ClaseRepository clases;
    @Autowired ReservaService reservas;
    String correo;
    final String password="PruebaSegura123!";
    UUID claseId;

    @BeforeEach void preparar() throws Exception {
        correo="test-"+UUID.randomUUID()+"@example.com";
        registrar(correo);
        Clase c=clases.save(new Clase("Yoga","Laura",LocalDate.now().plusDays(1),LocalTime.of(8,0),20,1));
        claseId=c.getId();
    }
    void registrar(String email) throws Exception {
        mvc.perform(post("/api/auth/registro").contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("nombre","Juan Pérez","correo",email,"password",password))))
            .andExpect(status().isCreated()).andExpect(jsonPath("passwordHash").doesNotExist());
    }
    JsonNode reservar() throws Exception {
        String body=mvc.perform(post("/api/reservas").with(httpBasic(correo,password)).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("claseId",claseId))))
            .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return json.readTree(body);
    }
    @Test void registroPermiteAccesoSinConfirmarCorreo() throws Exception {
        mvc.perform(get("/api/usuarios/me").with(httpBasic(correo,password))).andExpect(status().isOk()).andExpect(jsonPath("correo").value(correo));
    }
    @Test void requiereAutenticacion() throws Exception {
        mvc.perform(get("/api/clases")).andExpect(status().isUnauthorized());
    }
    @Test void reservarDescuentaUnCupoYSePuedeConsultar() throws Exception {
        JsonNode reserva=reservar();
        assertThat(clases.findById(claseId).orElseThrow().getCuposDisponibles()).isZero();
        mvc.perform(get("/api/reservas").with(httpBasic(correo,password))).andExpect(status().isOk()).andExpect(jsonPath("$[0].id").value(reserva.get("id").asText()));
    }
    @Test void duplicadoNoDescuentaOtroCupo() throws Exception {
        reservar();
        mvc.perform(post("/api/reservas").with(httpBasic(correo,password)).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("claseId",claseId))))
            .andExpect(status().isConflict()).andExpect(jsonPath("error").value("Ya tienes una reserva en esta clase"));
        assertThat(clases.findById(claseId).orElseThrow().getCuposDisponibles()).isZero();
    }
    @Test void noPermiteSobrecupo() throws Exception {
        reservar();
        String otro="otro-"+UUID.randomUUID()+"@example.com"; registrar(otro);
        mvc.perform(post("/api/reservas").with(httpBasic(otro,password)).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("claseId",claseId))))
            .andExpect(status().isConflict()).andExpect(jsonPath("error").value("No hay cupos disponibles"));
    }
    @Test void cancelarLiberaUnCupo() throws Exception {
        JsonNode reserva=reservar();
        mvc.perform(delete("/api/reservas/"+reserva.get("id").asText()).with(httpBasic(correo,password))).andExpect(status().isNoContent());
        assertThat(clases.findById(claseId).orElseThrow().getCuposDisponibles()).isEqualTo(1);
        mvc.perform(get("/api/reservas").with(httpBasic(correo,password))).andExpect(jsonPath("$.length()").value(0));
    }
    @Test void usuarioNoCancelaReservaAjena() throws Exception {
        JsonNode reserva=reservar();
        String otro="privado-"+UUID.randomUUID()+"@example.com"; registrar(otro);
        mvc.perform(delete("/api/reservas/"+reserva.get("id").asText()).with(httpBasic(otro,password))).andExpect(status().isConflict());
        mvc.perform(get("/api/reservas").with(httpBasic(otro,password))).andExpect(jsonPath("$.length()").value(0));
        assertThat(clases.findById(claseId).orElseThrow().getCuposDisponibles()).isZero();
    }
    @Test void vipDoceMesesCuesta1836000() throws Exception {
        mvc.perform(post("/api/membresias/simulacion").with(httpBasic(correo,password)).contentType(MediaType.APPLICATION_JSON).content("{\"plan\":\"VIP\",\"meses\":12}"))
            .andExpect(status().isOk()).andExpect(jsonPath("costo").value(1836000)).andExpect(jsonPath("descuento").value(0.15));
    }
    @Test void renovarPersisteFechaYPlan() throws Exception {
        mvc.perform(post("/api/membresias/renovacion").with(httpBasic(correo,password)).contentType(MediaType.APPLICATION_JSON).content("{\"plan\":\"PREMIUM\",\"meses\":3}"))
            .andExpect(status().isOk()).andExpect(jsonPath("fechaFin").value(LocalDate.now().plusMonths(3).toString()));
        mvc.perform(get("/api/membresias/me").with(httpBasic(correo,password))).andExpect(status().isOk()).andExpect(jsonPath("plan").value("PREMIUM"));
    }
    @Test void duracionInvalidaEsRechazada() throws Exception {
        mvc.perform(post("/api/membresias/renovacion").with(httpBasic(correo,password)).contentType(MediaType.APPLICATION_JSON).content("{\"plan\":\"VIP\",\"meses\":2}"))
            .andExpect(status().isConflict());
    }
    @Test void unSoloUsuarioGanaElUltimoCupoConcurrente() throws Exception {
        String otro="concurrente-"+UUID.randomUUID()+"@example.com"; registrar(otro);
        ExecutorService pool=Executors.newFixedThreadPool(2);
        CountDownLatch inicio=new CountDownLatch(1);
        try {
            List<Callable<Boolean>> intentos=List.of(()->intentar(correo,inicio),()->intentar(otro,inicio));
            List<Future<Boolean>> resultados=new ArrayList<>();
            for(var intento:intentos) resultados.add(pool.submit(intento));
            inicio.countDown();
            int exitos=0;
            for(var resultado:resultados) if(resultado.get(10,TimeUnit.SECONDS)) exitos++;
            assertThat(exitos).isEqualTo(1);
            assertThat(clases.findById(claseId).orElseThrow().getCuposDisponibles()).isZero();
        } finally { pool.shutdownNow(); }
    }
    boolean intentar(String usuario,CountDownLatch inicio) throws InterruptedException {
        inicio.await();
        try { reservas.reservar(usuario,claseId);return true; } catch(ReglaNegocioException e) { return false; }
    }
}
