# Historias de usuario y criterios de aceptación

| ID | Historia | Criterios de aceptación | Estado |
|---|---|---|---|
| HU-001 | Como visitante quiero registrarme para acceder al gimnasio. | Nombre, correo y contraseña obligatorios; correo válido; contraseña ≥ 8; correo duplicado rechazado; mensaje de registro exitoso. | Completada |
| HU-002 | Como usuario quiero iniciar sesión, cerrarla y recuperar mi contraseña. | Acceso con credenciales válidas; error con inválidas; cierre de sesión; correo de recuperación y página de nueva contraseña. | Completada |
| HU-003 | Como usuario quiero actualizar mi perfil. | Ver datos; editar nombre y teléfono; validación; mensaje de confirmación. | Completada |
| HU-004 | Como usuario quiero consultar mi membresía. | Plan, estado (Activa/Vencida con badge), fecha inicio, fecha fin, días restantes. | Completada |
| HU-005 | Como usuario quiero simular la renovación. | Seleccionar plan y duración; costo estimado; nueva fecha de vencimiento; sin pago real. | Completada |
| HU-006 | Como usuario quiero consultar clases grupales. | Nombre, instructor, fecha, hora, cupos; vista tarjetas y calendario. | Completada |
| HU-007 | Como usuario quiero reservar una clase. | Descuenta cupo; impide sobrecupo y reserva duplicada; confirmación. | Completada |
| HU-008 | Como usuario quiero cancelar una reserva. | Lista de reservas activas; confirmación; libera cupo; actualiza disponibilidad. | Completada |
| HU-009 | Como usuario quiero consultar mi rutina. | Ejercicio, series, repeticiones, observaciones; mensaje "No tienes rutinas asignadas actualmente" si no hay. | Completada |

## Reglas de negocio
- Precios mensuales (valores de ejemplo): Básico $80.000, Premium $120.000, VIP $180.000 COP.
- Descuento por duración: 3 meses 5%, 6 meses 10%, 12 meses 15%.
- La renovación extiende desde la fecha de fin si la membresía sigue activa; si está vencida, desde hoy.
- El estado de la membresía se deriva de la fecha de fin (Activa si `fecha_fin >= hoy`).
- Al registrarse, el usuario recibe membresía Básica de 30 días y una rutina inicial.
