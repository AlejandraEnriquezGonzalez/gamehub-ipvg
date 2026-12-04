-- Usuarios y roles (sin contraseñas)
SELECT id, nombre, alias, correo, rol, activo FROM usuarios;

-- Equipos con su capitán
SELECT e.id, e.nombre, e.juegoPreferido, e.estado, u.nombre AS capitan
FROM equipos e
JOIN usuarios u ON u.id = e.capitanId;

-- Inscripciones por torneo
SELECT i.id, t.nombre AS torneo, e.nombre AS equipo, i.estado, i.fecha
FROM inscripciones i
JOIN torneos t ON t.id = i.torneoId
JOIN equipos e ON e.id = i.equipoId
ORDER BY t.id;

-- Cupos ocupados por torneo
SELECT t.nombre, t.cupoMaximo, COUNT(i.id) AS ocupados
FROM torneos t
LEFT JOIN inscripciones i ON i.torneoId = t.id AND i.estado <> 'rechazada'
GROUP BY t.id, t.nombre, t.cupoMaximo;

-- Partidos, resultados, ganador y quién registró
SELECT p.id, t.nombre AS torneo, el.nombre AS equipoLocal,
       r.puntajeLocal, r.puntajeVisitante, ev.nombre AS equipoVisitante,
       g.nombre AS ganador, u.nombre AS registradoPor
FROM partidos p
JOIN torneos t ON t.id = p.torneoId
JOIN equipos el ON el.id = p.equipoLocalId
JOIN equipos ev ON ev.id = p.equipoVisitanteId
LEFT JOIN resultados r ON r.partidoId = p.id
LEFT JOIN equipos g ON g.id = r.ganadorId
LEFT JOIN usuarios u ON u.id = r.registradoPor;

-- Inscripciones duplicadas (debe salir vacío)
SELECT torneoId, equipoId, COUNT(*) AS veces
FROM inscripciones
GROUP BY torneoId, equipoId
HAVING COUNT(*) > 1;

-- Integrantes por equipo
SELECT e.nombre AS equipo, u.alias, u.nombre AS integrante
FROM equipo_integrantes ei
JOIN equipos e ON e.id = ei.equipoId
JOIN usuarios u ON u.id = ei.usuarioId;