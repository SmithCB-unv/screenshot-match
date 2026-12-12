# Clases para la evaluación académica — 12 de diciembre de 2026

## Problema encontrado

La base existente de la aplicación web contenía ocho clases, todas fechadas entre el 8 y el 15 de noviembre de 2026. No había clases futuras. La consulta de `SupabaseClaseRepository.findUpcoming()` filtra correctamente por `fecha >= hoy`, ordena por fecha y hora, y convierte los registros a entidades `Clase`; por eso devolvía una lista vacía. Los permisos permiten consultar clases a usuarios autenticados.

## Cambio realizado

Se añadieron únicamente los cinco registros siguientes a `public.clases`, en la base existente de Lovable Cloud:

| Clase | Instructor ficticio | Fecha | Hora | Cupos disponibles / capacidad |
|---|---|---|---|---|
| Yoga | Laura Méndez | 2026-12-13 | 08:00 | 20 / 20 |
| Spinning | Carlos Rivas | 2026-12-14 | 18:00 | 15 / 15 |
| Zumba | Valentina Castro | 2026-12-15 | 17:30 | 25 / 25 |
| CrossFit | Andrés Molina | 2026-12-16 | 07:00 | 12 / 12 |
| Entrenamiento funcional | Camila Torres | 2026-12-17 | 19:00 | 18 / 18 |

La inserción comprueba que no exista una clase futura del mismo tipo, ignorando diferencias de mayúsculas y espacios y considerando los nombres Funcional / Entrenamiento funcional equivalentes. No se cambiaron los ocho registros anteriores, el diseño visual, las historias de usuario, sus criterios, las reservas existentes ni el backend Java.

## Comprobaciones realizadas

- Base de datos: 13 clases en total, ocho anteriores y cinco futuras.
- Cupos inválidos: cero. Ningún cupo disponible es negativo ni excede la capacidad.
- Duplicados futuros por nombre normalizado, fecha y hora: cero.
- Reservar y cancelar siguen usando las funciones transaccionales existentes `reservar_clase` y `cancelar_reserva`, sin escrituras directas desde las pantallas.
- Las pantallas invalidan las consultas de clases y reservas tras reservar o cancelar.
- Pasaron 11 pruebas automatizadas de la aplicación, incluyendo decremento del cupo, rechazo de duplicados/sobrecupo y liberación al cancelar. Estas pruebas usan repositorios en memoria; no sustituyen la prueba real en la aplicación.
- La compilación actual es correcta.

## Prueba manual pendiente, a cargo del usuario

El usuario eligió comprobar personalmente el flujo y no autorizó crear una cuenta temporal. No se creó ninguna cuenta ni se hizo una reserva para esta verificación.

1. Iniciar sesión, abrir **Clases grupales** y volver a cargar la página si estaba abierta antes de añadir los datos.
2. Comprobar que Yoga muestra **20/20 cupos**.
3. Pulsar **Reservar**: debe mostrar **Reservada** y **19/20 cupos**.
4. Abrir **Mis Reservas** y comprobar que aparece Yoga.
5. Pulsar **Cancelar reserva** y confirmar **Sí, cancelar**.
6. Volver a **Clases grupales**: Yoga debe volver a **20/20 cupos**, y la reserva debe desaparecer.

Las cifras suponen que otro usuario no reserva simultáneamente. Estos datos son sesiones de demostración concretas, no una programación recurrente: después del 17 de diciembre dejarán de ser futuras y será necesario programar nuevas sesiones.