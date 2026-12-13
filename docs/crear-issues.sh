#!/usr/bin/env bash
# Crea los issues del plan de TurnoYa. Ejecutar una sola vez dentro del repo.
set -e
gh issue create --title "[F1-T1] Probar la base en un teléfono" --body "Fase 1: Completar la base. Criterio: Creo y consulto registros en modo avión sin errores. Ver docs/PLANNING.md."
gh issue create --title "[F1-T2] Editar y borrar registros" --body "Fase 1: Completar la base. Criterio: Corrijo o elimino un registro, con confirmación antes de borrar. Ver docs/PLANNING.md."
gh issue create --title "[F2-T1] Agenda por profesional" --body "Fase 2: Núcleo de la propuesta. Criterio: Cada profesional tiene su agenda sin turnos cruzados. Ver docs/PLANNING.md."
gh issue create --title "[F2-T2] Registro de anticipo" --body "Fase 2: Núcleo de la propuesta. Criterio: El turno muestra anticipo y saldo. Ver docs/PLANNING.md."
gh issue create --title "[F2-T3] Recordatorio por WhatsApp" --body "Fase 2: Núcleo de la propuesta. Criterio: Se abre WhatsApp con fecha y hora prellenadas. Ver docs/PLANNING.md."
gh issue create --title "[F3-T1] Lista de espera" --body "Fase 3: Diferenciador. Criterio: Anoto a quien quiere un horario ocupado. Ver docs/PLANNING.md."
gh issue create --title "[F3-T2] Oferta del hueco cancelado" --body "Fase 3: Diferenciador. Criterio: Al cancelar veo a quién ofrecer ese horario. Ver docs/PLANNING.md."
gh issue create --title "[F4-T1] Piloto con 1 a 3 clientes" --body "Fase 4: Piloto y lanzamiento. Criterio: Usan la app dos semanas y anoto qué falta. Ver docs/PLANNING.md."
gh issue create --title "[F4-T2] APK y release v1.0.0" --body "Fase 4: Piloto y lanzamiento. Criterio: El APK instala y funciona en un teléfono limpio. Ver docs/PLANNING.md."
