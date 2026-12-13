# Estado del código

## Ya funciona
- Listado y alta de turno: `app/index.tsx`, `app/nuevo.tsx`.
- Detalle con "precio del turno": `app/detalle/[id].tsx`.
- Validación de formularios con pruebas: `src/lib/modelo.ts`.
- Tablas en `src/db/schema.ts`; formularios y consultas en `src/config.ts`.

Falta probarlo en un teléfono o emulador. Todavía no se puede editar ni borrar.

## Siguiente (ver [PLAN.md](PLAN.md))
- [ ] Editar y borrar registros
- [ ] Elegir clientes y servicios ya registrados (hoy se crean en cada turno)
- [ ] Horario de atención
- [ ] Cambiar el estado del turno
- [ ] Adelanto y lista de espera
- [ ] Recordatorios

## Cómo empezar
```bash
npm install
npx expo start
```
