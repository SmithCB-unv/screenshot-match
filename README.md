# ArmonGym — MVP de gestión de usuarios de gimnasio

## Descripción
Aplicación web responsive para que los usuarios de un gimnasio gestionen su cuenta, membresía, reservas de clases grupales y rutinas.

## Objetivo del MVP
1. Entregar un prototipo funcional, navegable y demostrable.
2. Dejar una arquitectura orientada a objetos (Entity / Repository / Service / Controller) que facilite la migración a **Java Spring Boot**.

## Tecnologías
| Capa | Tecnología |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui |
| Enrutamiento | TanStack Router / TanStack Start (equivalente a React Router, con rutas por archivo) |
| Formularios | React Hook Form + Zod |
| Datos | TanStack Query |
| Backend temporal | Lovable Cloud (PostgreSQL + Auth, compatible Supabase) |
| Pruebas | Vitest |

> Nota: la plantilla usa TanStack Router en lugar de React Router; la navegación y los conceptos son equivalentes.

## Arquitectura
```text
UI (rutas = Controllers)  ->  Services  ->  Repositories  ->  Base de datos (PostgreSQL)
src/routes/*              src/services/*  src/repositories/*  funciones SQL transaccionales
                     Entities: src/domain/models.ts
```
Las reglas críticas (cupos, renovación) se ejecutan en funciones SQL transaccionales (`reservar_clase`, `cancelar_reserva`, `renovar_membresia`), equivalentes a métodos `@Transactional` de un Service.

## Instalación
```bash
bun install        # o npm install
bun run dev        # http://localhost:8080
bunx vitest run    # pruebas unitarias
```
Variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (archivo `.env`).

## Despliegue
- Publicar desde Lovable (botón *Publish*), o
- Conectar el repositorio de GitHub a un hosting compatible con TanStack Start (Cloudflare / Vercel con adaptador) y configurar las variables de entorno.

## Estructura de carpetas
```text
src/
  domain/         Entidades (Usuario, Membresia, Clase, Reserva, Rutina) e historias de usuario
  repositories/   Acceso a datos
  services/       Casos de uso y reglas de negocio (+ pruebas)
  routes/         Páginas (controllers): auth, dashboard, perfil, membresia, clases, reservas, rutina, validacion
  components/     Componentes reutilizables (AppShell, ui/*)
docs/             Documentación académica
```

## Documentación
- [Repositorio ejecutable Java + Spring Boot con POO](backend/README.md): API independiente con H2, autenticación y pruebas; todavía no conectada al frontend.
- Demostración POO de TypeScript sin base de datos: `bun run demo` (o `npm run demo`).
- [Historias de usuario y criterios](docs/historias-usuario.md)
- [Casos de prueba](docs/casos-prueba.md)
- [Diccionario de datos y modelo E-R](docs/modelo-datos.md)
- [Manual técnico, UML y migración a Spring Boot](docs/manual-tecnico.md)
