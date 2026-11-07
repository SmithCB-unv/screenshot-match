# Modelo de datos

## Modelo entidad-relación
```mermaid
erDiagram
  USUARIOS ||--o{ MEMBRESIAS : tiene
  USUARIOS ||--o{ RESERVAS : realiza
  CLASES   ||--o{ RESERVAS : recibe
  USUARIOS ||--o{ RUTINAS : sigue
  USUARIOS { uuid id PK; text nombre; text correo UK; text telefono; timestamptz created_at }
  MEMBRESIAS { uuid id PK; uuid usuario_id FK; text plan; text estado; date fecha_inicio; date fecha_fin }
  CLASES { uuid id PK; text nombre; text instructor; date fecha; time hora; int capacidad_maxima; int cupos_disponibles }
  RESERVAS { uuid id PK; uuid usuario_id FK; uuid clase_id FK; timestamptz fecha_reserva }
  RUTINAS { uuid id PK; uuid usuario_id FK; text nombre_rutina; text ejercicio; int series; int repeticiones; text observaciones }
```

## Diccionario de datos
### usuarios
| Campo | Tipo | Restricción | Descripción |
|---|---|---|---|
| id | uuid | PK, FK a cuenta de autenticación | Identificador |
| nombre | text | NOT NULL | Nombre completo |
| correo | text | NOT NULL, UNIQUE | Correo electrónico |
| telefono | text | NULL | Teléfono |
| created_at | timestamptz | DEFAULT now() | Fecha de registro |

### membresias
| Campo | Tipo | Restricción | Descripción |
|---|---|---|---|
| id | uuid | PK | |
| usuario_id | uuid | FK usuarios, NOT NULL | Titular |
| plan | text | IN (Básico, Premium, VIP) | Plan |
| estado | text | IN (Activa, Vencida) | Estado almacenado (la app lo deriva de fecha_fin) |
| fecha_inicio | date | NOT NULL | |
| fecha_fin | date | NOT NULL | |

### clases
| Campo | Tipo | Restricción | Descripción |
|---|---|---|---|
| id | uuid | PK | |
| nombre | text | NOT NULL | Crossfit, Yoga, Spinning, Funcional, Zumba |
| instructor | text | NOT NULL | |
| fecha | date | NOT NULL | |
| hora | time | NOT NULL | |
| capacidad_maxima | int | > 0 | |
| cupos_disponibles | int | 0..capacidad_maxima | |

### reservas
| Campo | Tipo | Restricción | Descripción |
|---|---|---|---|
| id | uuid | PK | |
| usuario_id | uuid | FK usuarios | |
| clase_id | uuid | FK clases | |
| fecha_reserva | timestamptz | DEFAULT now() | |
| — | — | UNIQUE (usuario_id, clase_id) | Evita reservas duplicadas |

### rutinas
| Campo | Tipo | Restricción | Descripción |
|---|---|---|---|
| id | uuid | PK | |
| usuario_id | uuid | FK usuarios | |
| nombre_rutina | text | DEFAULT 'Full Body' | Tren Superior, Tren Inferior, Cardio, Full Body |
| ejercicio | text | NOT NULL | |
| series | int | NOT NULL | |
| repeticiones | int | NOT NULL | |
| observaciones | text | NULL | |

## Seguridad
Cada tabla tiene políticas de acceso por fila: un usuario solo ve y edita sus propios datos; las clases son visibles para usuarios autenticados. Las escrituras de reservas y membresías pasan por funciones transaccionales.

## Datos semilla
- Clases: Crossfit, Yoga, Spinning, Funcional, Zumba (8 sesiones en los próximos días, una casi llena y una sin cupos).
- Planes: Básico, Premium, VIP.
- Rutinas: Tren Superior, Tren Inferior, Cardio, Full Body (asignadas automáticamente al registrarse).
- Usuarios de prueba sugeridos: Juan Pérez, María Gómez, Carlos López — créelos desde la pantalla de registro (las cuentas requieren autenticación real, por eso no se insertan por SQL).
