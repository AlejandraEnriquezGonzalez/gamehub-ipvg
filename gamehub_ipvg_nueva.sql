-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 03-12-2026 a las 07:47:19
-- Versión del servidor: 10.4.28-MariaDB
-- Versión de PHP: 8.0.28

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `gamehub_ipvg_nueva`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `equipos`
--

CREATE TABLE `equipos` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `juegoPreferido` varchar(100) NOT NULL,
  `estado` enum('activo','inactivo') NOT NULL DEFAULT 'activo',
  `capitanId` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `equipos`
--

INSERT INTO `equipos` (`id`, `nombre`, `juegoPreferido`, `estado`, `capitanId`) VALUES
(2, 'GameHub Team', 'Valorant', 'activo', 1),
(3, 'Equipo Prueba 2', 'Valorant', 'activo', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `inscripciones`
--

CREATE TABLE `inscripciones` (
  `id` int(11) NOT NULL,
  `fecha` datetime NOT NULL DEFAULT current_timestamp(),
  `estado` enum('pendiente','aceptada','rechazada') NOT NULL DEFAULT 'pendiente',
  `torneoId` int(11) DEFAULT NULL,
  `equipoId` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `partidos`
--

CREATE TABLE `partidos` (
  `id` int(11) NOT NULL,
  `fechaHora` datetime NOT NULL,
  `ronda` varchar(100) NOT NULL,
  `estado` enum('programado','en_curso','finalizado','cancelado') NOT NULL DEFAULT 'programado',
  `torneoId` int(11) DEFAULT NULL,
  `equipoLocalId` int(11) DEFAULT NULL,
  `equipoVisitanteId` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `resultados`
--

CREATE TABLE `resultados` (
  `id` int(11) NOT NULL,
  `puntajeLocal` int(11) NOT NULL,
  `puntajeVisitante` int(11) NOT NULL,
  `partidoId` int(11) DEFAULT NULL,
  `ganadorId` int(11) DEFAULT NULL,
  `registradoPor` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `torneos`
--

CREATE TABLE `torneos` (
  `id` int(11) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `videojuego` varchar(100) NOT NULL,
  `modalidad` enum('eliminacion_directa','liga') NOT NULL,
  `fechaInicio` datetime NOT NULL,
  `cierreInscripcion` datetime NOT NULL,
  `cupoMaximo` int(11) NOT NULL,
  `estado` enum('proximo','en_curso','finalizado','cancelado') NOT NULL DEFAULT 'proximo'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `alias` varchar(50) NOT NULL,
  `correo` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `rol` enum('admin','estudiante') NOT NULL DEFAULT 'estudiante',
  `activo` tinyint(4) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `nombre`, `alias`, `correo`, `password`, `rol`, `activo`) VALUES
(1, 'Alejandra Enríquez', 'alejandra01', 'alejandra@example.com', '$2b$10$aOUKGRazp04913kGJUBX8ew4JP0sZHTlaAs7sWNrEy..ZhxQ/ixRm', 'estudiante', 1),
(2, 'Admin Prueba', 'adminprueba', 'adminprueba@example.com', '$2b$10$KQMYEmYx4BB5q5eyRT3Td.dQhOik/rfDDW23wnqJALHhPAKsdufU2', 'admin', 1);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `equipos`
--
ALTER TABLE `equipos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `IDX_49ba93a8a121dfcf7cb6f98992` (`nombre`),
  ADD KEY `FK_e49106d4b198da251e661dd4a23` (`capitanId`);

--
-- Indices de la tabla `inscripciones`
--
ALTER TABLE `inscripciones`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `IDX_d920a0904f4ad0cd8e9d1d1dfc` (`torneoId`,`equipoId`),
  ADD KEY `FK_5a44937ad16dae80c40b5a4d164` (`equipoId`);

--
-- Indices de la tabla `partidos`
--
ALTER TABLE `partidos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FK_3a5afded6749349922a3bf1698d` (`torneoId`),
  ADD KEY `FK_7cd2cefed2da636edc3a06c8650` (`equipoLocalId`),
  ADD KEY `FK_fe2b50c36cd8b6d5fa48c883e82` (`equipoVisitanteId`);

--
-- Indices de la tabla `resultados`
--
ALTER TABLE `resultados`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `REL_190d8bee9e90ebf95864b4bfcf` (`partidoId`),
  ADD KEY `FK_285a7fa10a3aabdfd2ac2f5f718` (`ganadorId`),
  ADD KEY `FK_403f627adcbe0ea7b29c255b1b9` (`registradoPor`);

--
-- Indices de la tabla `torneos`
--
ALTER TABLE `torneos`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `IDX_86c1ab44c24b70ce469068f9c6` (`alias`),
  ADD UNIQUE KEY `IDX_63665765c1a778a770c9bd585d` (`correo`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `equipos`
--
ALTER TABLE `equipos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `inscripciones`
--
ALTER TABLE `inscripciones`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `partidos`
--
ALTER TABLE `partidos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `resultados`
--
ALTER TABLE `resultados`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `torneos`
--
ALTER TABLE `torneos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `equipos`
--
ALTER TABLE `equipos`
  ADD CONSTRAINT `FK_e49106d4b198da251e661dd4a23` FOREIGN KEY (`capitanId`) REFERENCES `usuarios` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Filtros para la tabla `inscripciones`
--
ALTER TABLE `inscripciones`
  ADD CONSTRAINT `FK_5a44937ad16dae80c40b5a4d164` FOREIGN KEY (`equipoId`) REFERENCES `equipos` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `FK_c05055aee4efbfdc52933a2cf3c` FOREIGN KEY (`torneoId`) REFERENCES `torneos` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Filtros para la tabla `partidos`
--
ALTER TABLE `partidos`
  ADD CONSTRAINT `FK_3a5afded6749349922a3bf1698d` FOREIGN KEY (`torneoId`) REFERENCES `torneos` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `FK_7cd2cefed2da636edc3a06c8650` FOREIGN KEY (`equipoLocalId`) REFERENCES `equipos` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `FK_fe2b50c36cd8b6d5fa48c883e82` FOREIGN KEY (`equipoVisitanteId`) REFERENCES `equipos` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Filtros para la tabla `resultados`
--
ALTER TABLE `resultados`
  ADD CONSTRAINT `FK_190d8bee9e90ebf95864b4bfcf0` FOREIGN KEY (`partidoId`) REFERENCES `partidos` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `FK_285a7fa10a3aabdfd2ac2f5f718` FOREIGN KEY (`ganadorId`) REFERENCES `equipos` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `FK_403f627adcbe0ea7b29c255b1b9` FOREIGN KEY (`registradoPor`) REFERENCES `usuarios` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
