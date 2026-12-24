# Credenciales de prueba — TurnoYa

Cuentas que la app siembra sola en la base local la primera vez que se abre (solo para probar; en el login aparecen en «Acceso rápido de prueba», visible en modo desarrollo).

| Rol | Usuario | Contraseña | Qué ve |
|---|---|---|---|
| Encargada (titular) | `encargada` | `turno123` | «Barbería Estilo Norte» con datos: agenda de los 3 profesionales, caja, lista de espera, estadísticas, equipo y respaldo. Código de recuperación: `VALE-2026`. |
| Profesional | `barbero` | `barbero123` | Andrés Vaca: agenda, turnos, clientes, espera, caja (sin cerrar) y estadísticas. |
| Cliente | `cliente` | `cliente123` | Mateo Saavedra: sus turnos, reservar, cancelar o reprogramar, su historial, favoritos y lista de espera. |
| Negocio nuevo | `nuevo` | `nuevo123` | Rocío Zambrana con un negocio vacío (estados vacíos y primer uso). Código: `ROCI-2026`. |

Las contraseñas se guardan con SHA-256 y sal en `turnoya-cuentas.db`; cada negocio tiene su propio archivo SQLite.
