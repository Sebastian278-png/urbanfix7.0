-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 17-09-2025 a las 23:32:09
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

-- Ajustes de juego de caracteres
/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `urbanfix_crud`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `archivos_reporte`
--
CREATE TABLE `archivos_reporte` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `url_archivo` varchar(255) NOT NULL,
  `tipo_archivo` enum('imagen','video') NOT NULL,
  `id_reporte` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `id_reporte` (`id_reporte`),
  CONSTRAINT `archivos_reporte_ibfk_1` FOREIGN KEY (`id_reporte`) REFERENCES `reportes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `historial_estado_reporte`
--
CREATE TABLE `historial_estado_reporte` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `id_reporte` int(11) DEFAULT NULL,
  `estado_anterior` varchar(50) DEFAULT NULL,
  `estado_nuevo` varchar(50) DEFAULT NULL,
  `fecha_cambio` datetime DEFAULT NULL,
  `modificado_por` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `id_reporte` (`id_reporte`),
  KEY `modificado_por` (`modificado_por`),
  CONSTRAINT `historial_estado_reporte_ibfk_1` FOREIGN KEY (`id_reporte`) REFERENCES `reportes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `historial_estado_reporte_ibfk_2` FOREIGN KEY (`modificado_por`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `juntas_accion_comunal`
--
CREATE TABLE `juntas_accion_comunal` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `localidad` varchar(100) NOT NULL,
  `direccion` varchar(200) DEFAULT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `correo` varchar(100) DEFAULT NULL,
  `id_usuario` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_usuario` (`id_usuario`),
  CONSTRAINT `fk_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `juntas_accion_comunal`
--
INSERT INTO `juntas_accion_comunal` (`id`, `nombre`, `localidad`, `direccion`, `telefono`, `correo`, `id_usuario`) VALUES
(1, 'ricaute', 'linaje', 'calle 109 # 70 - 80', '313132222', 'rcaute@gmail.com', 7);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `mediciones_bache`
--
CREATE TABLE `mediciones_bache` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `profundidad_cm` float DEFAULT NULL,
  `ancho_cm` float DEFAULT NULL,
  `largo_cm` float DEFAULT NULL,
  `fecha_medicion` datetime DEFAULT NULL,
  `id_reporte` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `id_reporte` (`id_reporte`),
  CONSTRAINT `mediciones_bache_ibfk_1` FOREIGN KEY (`id_reporte`) REFERENCES `reportes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `reportes`
--
CREATE TABLE `reportes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `descripcion` text NOT NULL,
  `ubicacion` varchar(200) DEFAULT NULL,
  `estado` enum('abierto','en_progreso','resuelto') DEFAULT 'abierto',
  `fecha` datetime DEFAULT NULL,
  `id_usuario` int(11) NOT NULL,
  `id_tipo_bache` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `id_usuario` (`id_usuario`),
  KEY `id_tipo_bache` (`id_tipo_bache`),
  CONSTRAINT `reportes_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `reportes_ibfk_2` FOREIGN KEY (`id_tipo_bache`) REFERENCES `tipos_bache` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `roles`
--
CREATE TABLE `roles` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` enum('admin','ciudadano','jac') NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `roles`
--
INSERT INTO `roles` (`id`, `nombre`) VALUES
(1, 'admin'),
(2, 'ciudadano'),
(3, 'jac');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tipos_bache`
--
CREATE TABLE `tipos_bache` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `gravedad` enum('leve','media','alta') NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--
CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `apellido` varchar(100) NOT NULL,
  `documento` varchar(10) NOT NULL,
  `correo` varchar(100) NOT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `contrasena` varchar(200) NOT NULL,
  `id_rol` int(11) NOT NULL,
  `id_junta` int(11) DEFAULT NULL,
  `estado` varchar(20) DEFAULT 'activo',
  PRIMARY KEY (`id`),
  UNIQUE KEY `documento` (`documento`),
  UNIQUE KEY `correo` (`correo`),
  KEY `id_rol` (`id_rol`),
  KEY `id_junta` (`id_junta`),
  CONSTRAINT `usuarios_ibfk_1` FOREIGN KEY (`id_junta`) REFERENCES `juntas_accion_comunal` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `usuarios_ibfk_2` FOREIGN KEY (`id_rol`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_nombre_minusculas` CHECK (`nombre` REGEXP '^[a-z]+$'),
  CONSTRAINT `chk_documento_10_digitos` CHECK (`documento` REGEXP '^[0-9]{10}$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `usuarios`
--
INSERT INTO `usuarios` (`id`, `nombre`, `apellido`, `documento`, `correo`, `telefono`, `contrasena`, `id_rol`, `id_junta`, `estado`) VALUES
(1, 'jhon', 'gomez', '1234567890', 'jhon@gmail.com', NULL, '123456', 1, NULL, 'activo'),
(5, 'benito', 'zuares', '1234567890', 'benito@gmail.com', NULL, '123456', 3, NULL, 'bloqueado'),
(7, 'benito', 'zuares', '1234567890', 'benitolino@gmail.com', NULL, '123456', 3, NULL, 'activo');

COMMIT;

-- Restaurar configuración original
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
