# Estado del código

## Ya funciona (versión web en el puerto 8103; falta probar en teléfono)
- Cuentas con roles: encargado/a, profesional y cliente; registro del negocio, recuperación con código, equipo y perfil.
- Catálogo: servicios (duración, precio, categoría), profesionales con color y horario semanal por tramos, clientes con historial.
- Agenda diaria y semanal por profesional, sin cruces (RP-01 en código y con disparadores en la base).
- Reserva por pasos con horas libres, anticipo y confirmación por WhatsApp; reprogramar y cancelar.
- Anticipo y cobro del saldo; al cancelar se registra si se devuelve o se retiene (RP-02).
- Recordatorios de mañana por WhatsApp con plantilla editable; los cancelados no se recuerdan (RP-03).
- Lista de espera por orden de llegada sin duplicados (RP-04) y oferta del hueco cancelado con una sola aceptada (RP-05).
- Caja del día por medio de pago, movimientos manuales y cierre con arqueo.
- Estadísticas, historial de actividad, avisos dentro de la app y notificaciones locales, favoritos, reclamos, respaldo JSON y CSV.
- Tema claro/oscuro, tamaño de texto, «reducir movimiento», celular y tableta.

## Pendiente
- Probar en un teléfono Android real y generar el APK.
- Reemplazar las imágenes provisionales por las de Codex (prompts en [IMAGENES-CODEX.md](IMAGENES-CODEX.md)).
- Piloto con clientes reales.

## Cómo empezar
```bash
npm install
npm run web   # http://localhost:8103
```
Credenciales en [CREDENCIALES.md](CREDENCIALES.md).
