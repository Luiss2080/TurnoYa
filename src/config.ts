import type { Config } from './lib/modelo';

// Formularios y consultas propios de esta app.
export const config: Config = {
  uno: "turno",
  resumen: {"etiqueta":"Precio del turno","dinero":true,"sql":"SELECT precio AS v FROM turnos WHERE id = ?"},
  campos: [{"etiqueta":"Cliente","tipo":"texto"},{"etiqueta":"Teléfono","tipo":"texto?"},{"etiqueta":"Servicio","tipo":"texto"},{"etiqueta":"Duración (minutos)","tipo":"positivo"},{"etiqueta":"Precio (Bs)","tipo":"numero"},{"etiqueta":"Fecha (AAAA-MM-DD)","tipo":"fecha"},{"etiqueta":"Hora (HH:MM, ej. 09:30)","tipo":"texto"}],
  insertar: [{"sql":"INSERT INTO clientes (nombre, telefono) VALUES (?, ?)","args":[0,1]},{"sql":"INSERT INTO servicios (nombre, minutos, precio) VALUES (?, ?, ?)","args":[2,3,4]},{"sql":"INSERT INTO turnos (cliente_id, servicio_id, inicio, fin, precio) VALUES ((SELECT MAX(id) FROM clientes), ?, strftime('%Y-%m-%d %H:%M', ? || ' ' || ?), strftime('%Y-%m-%d %H:%M', ? || ' ' || ?, '+' || ? || ' minutes'), ?)","args":["prev",5,6,5,6,3,4]}],
  listar: "SELECT t.id, t.inicio || ' · ' || c.nombre AS titulo, s.nombre || ' · ' || t.estado AS detalle FROM turnos t JOIN clientes c ON c.id = t.cliente_id JOIN servicios s ON s.id = t.servicio_id ORDER BY t.inicio",
  secciones: [],
};
