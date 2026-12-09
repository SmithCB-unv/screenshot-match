# Manual técnico y guía de migración a Java Spring Boot

## 1. Arquitectura por capas
La versión Java ya se encuentra en `backend/`: consulta su README para ejecutarla con Maven. Es una API independiente; el frontend actual sigue conectado a Lovable Cloud. En TypeScript, entidades, adaptadores de repositorios y servicios son clases, y los servicios reciben contratos por constructor.

```text
Controller  (src/routes/*)            -> @RestController
Service     (src/services/*, funciones SQL) -> @Service @Transactional
Repository  (src/repositories/index.ts)     -> interface ... extends JpaRepository (backend/.../repository)
Entity      (src/domain/models.ts)          -> @Entity
```

## 2. Entidades
### Usuario
- **Atributos:** id, nombre, correo, telefono, createdAt
- **Responsabilidades:** identificar al cliente y sus datos de contacto.
- **Relaciones:** 1..* Membresia, 0..* Reserva, 0..* Rutina.

### Membresia
- **Atributos:** id, usuarioId, plan, fechaInicio, fechaFin
- **Responsabilidades:** `estado()` (Activa/Vencida), `diasRestantes()`, renovación.
- **Relaciones:** * a 1 Usuario.

### Clase
- **Atributos:** id, nombre, instructor, fecha, hora, capacidadMaxima, cuposDisponibles
- **Responsabilidades:** `tieneCupos()`, descontar/liberar cupo.
- **Relaciones:** 1 a 0..* Reserva.

### Reserva
- **Atributos:** id, usuario, clase, fechaReserva
- **Responsabilidades:** vincular usuario y clase; única por par usuario-clase.
- **Relaciones:** * a 1 Usuario, * a 1 Clase.

### Rutina
- **Atributos:** id, usuarioId, nombreRutina, ejercicio, series, repeticiones, observaciones
- **Responsabilidades:** describir un ejercicio del plan del usuario.
- **Relaciones:** * a 1 Usuario.

## 3. Diagrama UML de clases
```mermaid
classDiagram
  class Usuario { -UUID id; -String nombre; -String correo; -String telefono; -Instant createdAt }
  class Membresia { -UUID id; -Plan plan; -LocalDate fechaInicio; -LocalDate fechaFin; +estado() EstadoMembresia; +diasRestantes() int }
  class Clase { -UUID id; -String nombre; -String instructor; -LocalDate fecha; -LocalTime hora; -int capacidadMaxima; -int cuposDisponibles; +tieneCupos() boolean; +descontarCupo(); +liberarCupo() }
  class Reserva { -UUID id; -Instant fechaReserva }
  class Rutina { -UUID id; -String nombreRutina; -String ejercicio; -int series; -int repeticiones; -String observaciones }
  class Plan { <<enumeration>> BASICO; PREMIUM; VIP }
  Usuario "1" --> "*" Membresia
  Usuario "1" --> "*" Reserva
  Clase "1" --> "*" Reserva
  Usuario "1" --> "*" Rutina
  Membresia --> Plan
  class MembresiaService { +consultar(usuarioId); +simularRenovacion(plan, meses); +renovar(usuarioId, plan, meses) }
  class ReservaService { +reservar(usuarioId, claseId); +cancelar(usuarioId, reservaId); +listar(usuarioId) }
  ReservaService ..> Clase
  ReservaService ..> Reserva
  MembresiaService ..> Membresia
```

## 4. Diagrama de casos de uso
```mermaid
flowchart LR
  V((Visitante)) --> R[Registrarse]
  V --> L[Iniciar sesión]
  V --> P[Recuperar contraseña]
  U((Usuario)) --> PF[Actualizar perfil]
  U --> M[Consultar membresía]
  U --> S[Simular renovación]
  U --> C[Consultar clases]
  U --> RC[Reservar clase]
  U --> CR[Cancelar reserva]
  U --> RT[Consultar rutina]
  U --> CS[Cerrar sesión]
```

## 5. Endpoints sugeridos (Spring Boot)
| Método | Ruta | Controller.método | Equivalente actual |
|---|---|---|---|
| POST | /api/auth/registro | AuthController.registrar | signUp |
| POST | /api/auth/login | AuthController.login | signInWithPassword |
| GET/PUT | /api/usuarios/me | UsuarioController | UsuarioRepository.findMe/update |
| GET | /api/membresias/me | MembresiaController.consultar | MembresiaRepository.findMine |
| POST | /api/membresias/simulacion | MembresiaController.simular | calcularRenovacion |
| POST | /api/membresias/renovacion | MembresiaController.renovar | renovar_membresia |
| GET | /api/clases | ClaseController.listar | ClaseRepository.findUpcoming |
| POST | /api/reservas | ReservaController.reservar | reservar_clase |
| DELETE | /api/reservas/{id} | ReservaController.cancelar | cancelar_reserva |
| GET | /api/rutinas/me | RutinaController.listar | RutinaRepository.findMine |

## 6. Ejemplo de Service en Java
```java
@Service
@RequiredArgsConstructor
public class ReservaService {
  private final ClaseRepository claseRepo;
  private final ReservaRepository reservaRepo;

  @Transactional
  public Reserva reservar(UUID usuarioId, UUID claseId) {
    if (reservaRepo.existsByUsuarioIdAndClaseId(usuarioId, claseId))
      throw new ReglaNegocioException("Ya tienes una reserva en esta clase");
    Clase clase = claseRepo.findByIdForUpdate(claseId).orElseThrow();
    if (!clase.tieneCupos()) throw new ReglaNegocioException("No hay cupos disponibles");
    clase.descontarCupo();
    return reservaRepo.save(new Reserva(usuarioId, clase));
  }
}
```

## 7. Pasos de migración
1. Crear proyecto Spring Boot (Web, Data JPA, Security, Validation, PostgreSQL).
2. Reutilizar el esquema SQL de `docs/modelo-datos.md` (o Flyway).
3. Mapear entidades de `src/domain/models.ts` a clases `@Entity`.
4. Portar las funciones SQL (`reservar_clase`, `cancelar_reserva`, `renovar_membresia`) a Services `@Transactional`.
5. Implementar autenticación con Spring Security + JWT.
6. Apuntar el frontend a los nuevos endpoints reemplazando únicamente la capa `src/repositories`.
