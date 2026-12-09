# ArmonGym — Java con Spring Boot y POO

Backend REST independiente, ejecutable y listo para subir a un repositorio. No reemplaza ni se conecta automáticamente a la aplicación web de Lovable.

## Requisitos

- JDK 17 o superior.
- Maven 3.9 o superior.
- No necesitas instalar una base de datos para la demostración.

## Ejecutar

Abre una terminal en esta carpeta (la que contiene `pom.xml`):

```bash
mvn test
mvn spring-boot:run
```

Abre `http://localhost:8081/api/health`: debe responder con `estado: OK`.

Para generar un archivo ejecutable:

```bash
mvn clean package
java -jar target/armongym-backend-1.0.0.jar
```

La base H2 está en memoria: los datos desaparecen al detener la aplicación. Se crean tres clases de demostración al arrancar, pero no hay cuentas predefinidas. Cada registro recibe una rutina Full Body.

## Probar con Postman

1. Envía `POST http://localhost:8081/api/auth/registro` con tipo JSON:

```json
{
  "nombre": "Juan Pérez",
  "correo": "juan@example.com",
  "password": "SoloParaDemo123!"
}
```

2. En las siguientes solicitudes selecciona **Authorization → Basic Auth**, usando ese correo y esa contraseña. El registro permite acceso inmediato, sin confirmar el correo.
3. Envía `GET /api/clases` y copia el `id` de Yoga.
4. Envía `POST /api/reservas` con `{"claseId":"el-id-copiado"}`. Devuelve la reserva creada.
5. Comprueba `GET /api/reservas` y `GET /api/clases`: aparece la reserva y el cupo disminuye.
6. Envía `DELETE /api/reservas/{id}` y comprueba que el cupo se libera.
7. Prueba `POST /api/membresias/simulacion` con `{"plan":"VIP","meses":12}`: el costo es `1836000` COP.
8. `POST /api/membresias/renovacion` con el mismo cuerpo persiste la renovación simulada; `GET /api/membresias/me` la consulta.

La contraseña del ejemplo es pública y solo para una cuenta local de demostración; no la reutilices en servicios reales.

## Endpoints

| Método | Ruta | Resultado |
|---|---|---|
| GET | /api/health | Estado público |
| POST | /api/auth/registro | Crear cuenta |
| GET / PUT | /api/usuarios/me | Consultar / actualizar perfil propio |
| GET | /api/clases | Clases próximas |
| GET | /api/membresias/me | Membresía propia (204 si no existe) |
| POST | /api/membresias/simulacion | Costo y fecha sin persistir |
| POST | /api/membresias/renovacion | Renovación simulada persistida |
| GET / POST | /api/reservas | Listar propias / reservar clase |
| DELETE | /api/reservas/{id} | Cancelar reserva propia |
| GET | /api/rutinas/me | Rutina propia |

Planes: `BASICO`, `PREMIUM`, `VIP`. Duraciones: 1, 3, 6 y 12 meses. Los errores de negocio devuelven 409; solicitudes inválidas, 400; falta de autenticación, 401.

## Organización orientada a objetos

```text
src/main/java/com/armongym/
  domain/       Entidades encapsuladas y reglas de estado/cupos
  repository/   Contratos JpaRepository y consultas con bloqueo
  service/      Casos de uso con inyección por constructor
  controller/   API REST y manejo uniforme de errores
  dto/          Solicitudes validadas y respuestas sin contraseñas
  config/       Seguridad y datos de demostración
src/test/       Pruebas de dominio, API autenticada y concurrencia
```

- **Encapsulación:** atributos privados y métodos de negocio en las entidades.
- **Abstracción:** interfaces de repositorios, sin SQL en los controladores.
- **Polimorfismo:** Spring Data implementa los contratos de repositorio.
- **Composición:** servicios reciben sus colaboradores por constructor.
- **Transacciones:** reservar, cancelar y renovar son operaciones atómicas; bloqueos pesimistas serializan las escrituras sobre una misma clase o usuario.
- **Privacidad:** el usuario se obtiene de las credenciales autenticadas, no de un identificador enviado por el cliente; nunca se devuelven hashes de contraseña.

## Alcance y límites

Esta entrega es una **API local académica**, no una interfaz gráfica nueva ni un despliegue de producción. Usa HTTP Basic sin cookies y excluye `/api/**` de CSRF para clientes REST como Postman; no lo expongas públicamente ni reutilices este esquema para clientes de navegador sin revisar CSRF, HTTPS, sesiones/tokens, límites de solicitudes y auditoría. No incluye recuperación de contraseña por correo, pagos reales, roles administrativos ni conexión del frontend a Java.

El perfil `postgres` es un punto de configuración para la migración: requiere un esquema compatible creado previamente, ya que usa `ddl-auto: validate`. Configura `DATABASE_URL`, `DATABASE_USERNAME` y `DATABASE_PASSWORD` en tu entorno y ejecuta `mvn spring-boot:run -Dspring-boot.run.profiles=postgres`. No guardes credenciales en el repositorio. Ese perfil no ha sido verificado contra una instancia PostgreSQL.

## Subir a GitHub

Crea un repositorio vacío y sube el contenido de esta carpeta, incluido `.gitignore`; no subas `target/`, archivos `.env` ni credenciales. Puedes abrirlo como proyecto Maven en IntelliJ IDEA, Eclipse o VS Code con soporte Java.