<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de TurnoYa" />
  <h1>TurnoYa</h1>
  <p><b>Reserva con anticipo y lista de espera que ofrece el hueco cancelado.</b></p>
  <img src="https://img.shields.io/badge/estado-1.0%20web-pink?style=for-the-badge" alt="Estado: 1.0 web" />
  <img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo" alt="Expo" />
  <img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react" alt="React_Native" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite" />
  <img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia-MIT" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/TurnoYa" alt="Último commit" />
  <img src="https://img.shields.io/badge/PRs-bienvenidos-brightgreen.svg" alt="PRs bienvenidos" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

**TurnoYa** es una app móvil para Android e iOS que funciona sin conexión: los datos quedan en el teléfono.

**Para:** barberías, peluquerías, consultorios y estéticas · **Estado:** 1.0 completa en versión web (puerto 8103), falta el piloto en teléfon## 🎬 Vista rápida

<table>
  <tr>
    <td align="center" valign="top" width="25%"><img src="docs/screenshots/login.png" width="100%" alt="Login de TurnoYa" /><br /><sub>Login</sub></td>
    <td align="center" valign="top" width="25%"><img src="docs/screenshots/inicio.png" width="100%" alt="Inicio con el resumen del día" /><br /><sub>Inicio</sub></td>
    <td align="center" valign="top" width="25%"><img src="docs/screenshots/agenda.png" width="100%" alt="Agenda diaria por profesional" /><br /><sub>Agenda</sub></td>
    <td align="center" valign="top" width="25%"><img src="docs/screenshots/turno.png" width="100%" alt="Detalle del turno con anticipo y saldo" /><br /><sub>Turno</sub></td>
  </tr>
  <tr>
    <td align="center" valign="top"><img src="docs/screenshots/oferta.png" width="100%" alt="Oferta del hueco cancelado" /><br /><sub>Hueco cancelado</sub></td>
    <td align="center" valign="top"><img src="docs/screenshots/espera.png" width="100%" alt="Lista de espera" /><br /><sub>Lista de espera</sub></td>
    <td align="center" valign="top"><img src="docs/screenshots/caja.png" width="100%" alt="Caja del día" /><br /><sub>Caja del día</sub></td>
    <td align="center" valign="top"><img src="docs/screenshots/cliente.png" width="100%" alt="Mis turnos del cliente" /><br /><sub>Cliente</sub></td>
  </tr>
</table>

Capturas de la versión web a tamaño de teléfono con la demo «Barbería Estilo Norte».

```text
Reservar: servicio → profesional → día y hora libre → cliente → anticipo → confirmar por WhatsApp
Cancelar: motivo → devolver o retener anticipo → ofrecer el hueco a la lista de espera
```

## ✨ Características

| Característica | Detalle |
|---|---|
| Agenda por profesional (HU-01) | Día y semana, colores por profesional, horas libres calculadas con su horario; nunca dos turnos cruzados del mismo profesional (RP-01, también con disparadores en SQLite) |
| Anticipo y cobro (HU-02) | Anticipo al reservar, cobro del saldo y devolución; al cancelar se elige devolver o retener (RP-02) |
| Recordatorio por WhatsApp (HU-03) | Botón en el turno y lista de mañana con plantilla editable; los cancelados no se recuerdan (RP-03) |
| Lista de espera (HU-04) | Preferencia de días, franja y profesional, por orden de llegada, sin duplicados (RP-04) |
| Hueco cancelado (HU-05) | Candidatos de la lista con botón de WhatsApp; si uno acepta se cierran las otras ofertas (RP-05) |
| Caja del día | Por medio de pago, ingresos y egresos manuales, cierre con arqueo y exportación CSV |
| Clientes | Historial, visitas, gastado y ausencias |
| Roles | Encargado/a, profesional y cliente (el cliente reserva, cancela y reprograma lo suyo) |
| Más | Estadísticas con gráficos, historial de actividad, avisos, favoritos, reclamos, respaldo JSON, tema oscuro, celular y tableta |

## 🏗️ Arquitectura

```mermaid
flowchart LR
    P["Pantallas<br/>app/ (Expo Router)"] --> C["Componentes y reglas<br/>src/components y src/lib"]
    C --> D["Consultas<br/>src/db"]
    D --> S[("SQLite por negocio<br/>+ base de cuentas")]
```

| Capa | Tecnología |
|---|---|
| App | React Native + Expo 58 (TypeScript) |
| Estilos | NativeWind (Tailwind) con tema claro y oscuro |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite), migraciones idempotentes |
| Pruebas | Jest (reglas y base SQLite real) |

## 🚀 Inicio rápido

```bash
npm install
npm run web        # http://localhost:8103
npx expo start     # Expo Go o emulador
```

Cuentas de prueba en [docs/CREDENCIALES.md](docs/CREDENCIALES.md) (también en «Acceso rápido de prueba» del login).

## 🧪 Pruebas

```bash
npm test
npx tsc --noEmit
npx expo lint
```

## 🔒 Seguridad

- Los datos viven en el dispositivo (SQLite); no hay servidor.
- Contraseñas con SHA-256 y sal; recuperación del titular con código.
- Respaldo y restauración en un archivo JSON.

## 🚧 Lo que todavía no existe

- Prueba en un teléfono real y APK.
- Imágenes definitivas (hoy hay provisionales; prompts en [docs/IMAGENES-CODEX.md](docs/IMAGENES-CODEX.md)).
- Cobros en línea y facturación (fuera de la 1.0).

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado](docs/ESTADO.md) · [Auditoría](docs/AUDITORIA.md)

)

## 🤝 Contribuir

Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## 📄 Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · Reserva con anticipo y lista de espera que ofrece el hueco cancelado</sub>
</div>
