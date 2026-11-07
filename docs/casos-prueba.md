# Casos de prueba

| ID | HU | Escenario | Pasos | Resultado esperado |
|---|---|---|---|---|
| CP-01 | HU-001 | Registro válido | Llenar nombre, correo nuevo, contraseña de 8+ | Mensaje "Registro exitoso", correo de confirmación |
| CP-02 | HU-001 | Campos vacíos | Enviar formulario vacío | Mensajes de campo obligatorio |
| CP-03 | HU-001 | Correo inválido | Correo "juan@" | "Correo no válido" |
| CP-04 | HU-001 | Contraseña corta | "1234567" | "Mínimo 8 caracteres" |
| CP-05 | HU-001 | Correo duplicado | Registrar un correo ya existente | "Este correo ya está registrado" |
| CP-06 | HU-002 | Login correcto | Credenciales válidas | Redirige al Inicio (dashboard) |
| CP-07 | HU-002 | Login incorrecto | Contraseña errada | "Correo o contraseña incorrectos" |
| CP-08 | HU-002 | Cerrar sesión | Menú → Cerrar sesión | Vuelve a /auth; rutas privadas redirigen |
| CP-09 | HU-002 | Recuperar contraseña | "Olvidé mi contraseña" → correo | Mensaje de envío; enlace abre /reset-password |
| CP-10 | HU-003 | Editar perfil | Cambiar nombre y teléfono → Guardar | "Perfil actualizado correctamente" |
| CP-11 | HU-003 | Teléfono inválido | "abc" | "Teléfono no válido" |
| CP-12 | HU-004 | Ver membresía | Abrir Mi Membresía | Plan, badge de estado, fechas, días restantes |
| CP-13 | HU-005 | Simular renovación | Elegir VIP + 12 meses | Costo $1.836.000 y nueva fecha +12 meses |
| CP-14 | HU-006 | Ver clases | Abrir Clases, alternar Tarjetas/Calendario | Ambas vistas con cupos |
| CP-15 | HU-007 | Reservar | Clic Reservar en clase con cupos | Confirmación; cupo −1; aparece en Mis Reservas |
| CP-16 | HU-007 | Sin cupos | Clase con 0 cupos | Botón deshabilitado / error "No hay cupos disponibles" |
| CP-17 | HU-007 | Duplicado | Reservar dos veces la misma clase | Muestra "Reservada"; servidor rechaza duplicado |
| CP-18 | HU-008 | Cancelar | Mis Reservas → Cancelar → Confirmar | Reserva eliminada; cupo +1 |
| CP-19 | HU-009 | Ver rutina | Abrir Mi Rutina | Tablas por rutina |
| CP-20 | HU-009 | Sin rutina | Usuario sin rutinas | "No tienes rutinas asignadas actualmente" |

Pruebas automatizadas: `src/services/membresia.rules.test.ts` (renovación, estado, días restantes, cupos).
