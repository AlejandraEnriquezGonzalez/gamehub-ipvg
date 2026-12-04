-- MySQL dump 10.13  Distrib 8.4.13, for Win64 (x86_64)
--
-- Host: localhost    Database: gamehub_ipvg_nueva
-- ------------------------------------------------------
-- Server version	8.4.13

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `equipo_integrantes`
--

DROP TABLE IF EXISTS `equipo_integrantes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `equipo_integrantes` (
  `equipoId` int NOT NULL,
  `usuarioId` int NOT NULL,
  PRIMARY KEY (`equipoId`,`usuarioId`),
  KEY `IDX_231744b2a0c3a53e62fab92dbc` (`equipoId`),
  KEY `IDX_80b30505bf31cab3de9c0c79af` (`usuarioId`),
  CONSTRAINT `FK_231744b2a0c3a53e62fab92dbcd` FOREIGN KEY (`equipoId`) REFERENCES `equipos` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `FK_80b30505bf31cab3de9c0c79afa` FOREIGN KEY (`usuarioId`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipo_integrantes`
--

LOCK TABLES `equipo_integrantes` WRITE;
/*!40000 ALTER TABLE `equipo_integrantes` DISABLE KEYS */;
INSERT INTO `equipo_integrantes` VALUES (2,2);
/*!40000 ALTER TABLE `equipo_integrantes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `equipos`
--

DROP TABLE IF EXISTS `equipos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `equipos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `juegoPreferido` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `estado` enum('activo','inactivo') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'activo',
  `capitanId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_49ba93a8a121dfcf7cb6f98992` (`nombre`),
  KEY `FK_e49106d4b198da251e661dd4a23` (`capitanId`),
  CONSTRAINT `FK_e49106d4b198da251e661dd4a23` FOREIGN KEY (`capitanId`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipos`
--

LOCK TABLES `equipos` WRITE;
/*!40000 ALTER TABLE `equipos` DISABLE KEYS */;
INSERT INTO `equipos` VALUES (2,'GameHub Team','Valorant','activo',1),(3,'Equipo Prueba 2','Valorant','activo',1),(5,'equipo1','Otro','activo',1);
/*!40000 ALTER TABLE `equipos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `inscripciones`
--

DROP TABLE IF EXISTS `inscripciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `inscripciones` (
  `id` int NOT NULL AUTO_INCREMENT,
  `fecha` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `estado` enum('pendiente','aceptada','rechazada') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pendiente',
  `torneoId` int DEFAULT NULL,
  `equipoId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_d920a0904f4ad0cd8e9d1d1dfc` (`torneoId`,`equipoId`),
  KEY `FK_5a44937ad16dae80c40b5a4d164` (`equipoId`),
  CONSTRAINT `FK_5a44937ad16dae80c40b5a4d164` FOREIGN KEY (`equipoId`) REFERENCES `equipos` (`id`),
  CONSTRAINT `FK_c05055aee4efbfdc52933a2cf3c` FOREIGN KEY (`torneoId`) REFERENCES `torneos` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `inscripciones`
--

LOCK TABLES `inscripciones` WRITE;
/*!40000 ALTER TABLE `inscripciones` DISABLE KEYS */;
INSERT INTO `inscripciones` VALUES (1,'2026-12-04 00:03:29','aceptada',1,2),(2,'2026-12-04 00:04:53','aceptada',1,3),(3,'2026-12-04 01:31:31','aceptada',2,2),(4,'2026-12-04 01:31:35','aceptada',2,3);
/*!40000 ALTER TABLE `inscripciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `partidos`
--

DROP TABLE IF EXISTS `partidos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `partidos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `fechaHora` datetime NOT NULL,
  `ronda` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `estado` enum('programado','en_curso','finalizado','cancelado') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'programado',
  `torneoId` int DEFAULT NULL,
  `equipoLocalId` int DEFAULT NULL,
  `equipoVisitanteId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK_3a5afded6749349922a3bf1698d` (`torneoId`),
  KEY `FK_7cd2cefed2da636edc3a06c8650` (`equipoLocalId`),
  KEY `FK_fe2b50c36cd8b6d5fa48c883e82` (`equipoVisitanteId`),
  CONSTRAINT `FK_3a5afded6749349922a3bf1698d` FOREIGN KEY (`torneoId`) REFERENCES `torneos` (`id`),
  CONSTRAINT `FK_7cd2cefed2da636edc3a06c8650` FOREIGN KEY (`equipoLocalId`) REFERENCES `equipos` (`id`),
  CONSTRAINT `FK_fe2b50c36cd8b6d5fa48c883e82` FOREIGN KEY (`equipoVisitanteId`) REFERENCES `equipos` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `partidos`
--

LOCK TABLES `partidos` WRITE;
/*!40000 ALTER TABLE `partidos` DISABLE KEYS */;
INSERT INTO `partidos` VALUES (1,'2026-12-15 15:00:00','Fecha 1','finalizado',1,2,3),(2,'2026-12-04 01:35:00','Fecha 1','finalizado',2,2,3);
/*!40000 ALTER TABLE `partidos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `resultados`
--

DROP TABLE IF EXISTS `resultados`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `resultados` (
  `id` int NOT NULL AUTO_INCREMENT,
  `puntajeLocal` int NOT NULL,
  `puntajeVisitante` int NOT NULL,
  `partidoId` int DEFAULT NULL,
  `ganadorId` int DEFAULT NULL,
  `registradoPor` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `REL_190d8bee9e90ebf95864b4bfcf` (`partidoId`),
  KEY `FK_285a7fa10a3aabdfd2ac2f5f718` (`ganadorId`),
  KEY `FK_403f627adcbe0ea7b29c255b1b9` (`registradoPor`),
  CONSTRAINT `FK_190d8bee9e90ebf95864b4bfcf0` FOREIGN KEY (`partidoId`) REFERENCES `partidos` (`id`),
  CONSTRAINT `FK_285a7fa10a3aabdfd2ac2f5f718` FOREIGN KEY (`ganadorId`) REFERENCES `equipos` (`id`),
  CONSTRAINT `FK_403f627adcbe0ea7b29c255b1b9` FOREIGN KEY (`registradoPor`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `resultados`
--

LOCK TABLES `resultados` WRITE;
/*!40000 ALTER TABLE `resultados` DISABLE KEYS */;
INSERT INTO `resultados` VALUES (1,13,7,1,2,2),(2,2,1,2,2,2);
/*!40000 ALTER TABLE `resultados` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `torneos`
--

DROP TABLE IF EXISTS `torneos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `torneos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `videojuego` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `modalidad` enum('eliminacion_directa','liga') COLLATE utf8mb4_unicode_ci NOT NULL,
  `fechaInicio` datetime NOT NULL,
  `cierreInscripcion` datetime NOT NULL,
  `cupoMaximo` int NOT NULL,
  `estado` enum('proximo','en_curso','finalizado','cancelado') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'proximo',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `torneos`
--

LOCK TABLES `torneos` WRITE;
/*!40000 ALTER TABLE `torneos` DISABLE KEYS */;
INSERT INTO `torneos` VALUES (1,'Copa IPVG Valorant 2026','Valorant','liga','2026-12-15 10:00:00','2026-12-10 23:59:00',8,'proximo'),(2,'Liga IPVG LoL 2026','LoL','liga','2026-12-07 08:15:00','2026-12-06 00:15:00',8,'proximo');
/*!40000 ALTER TABLE `torneos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `alias` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `correo` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `rol` enum('admin','estudiante') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'estudiante',
  `activo` tinyint NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_86c1ab44c24b70ce469068f9c6` (`alias`),
  UNIQUE KEY `IDX_63665765c1a778a770c9bd585d` (`correo`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (1,'Alejandra Enríquez','alejandra01','alejandra@example.com','$2b$10$aOUKGRazp04913kGJUBX8ew4JP0sZHTlaAs7sWNrEy..ZhxQ/ixRm','estudiante',1),(2,'Admin Prueba','adminprueba','adminprueba@example.com','$2b$10$KQMYEmYx4BB5q5eyRT3Td.dQhOik/rfDDW23wnqJALHhPAKsdufU2','admin',1);
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-04  2:27:53
