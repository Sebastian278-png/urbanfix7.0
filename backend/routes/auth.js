const express = require("express");
const router = express.Router();
const db = require("../config/database");
const bcrypt = require("bcryptjs");
require("dotenv").config();

// ========================
// GET /auth/users
// ========================
router.get("/users", (req, res) => {
  const sql = `
    SELECT u.id, u.nombre, u.apellido, u.correo, u.id_rol, u.creado_en,
           j.nombre AS nombre_jac, j.localidad, j.direccion, j.telefono AS telefono_jac, j.creado_en AS creado_en_jac
    FROM usuarios u
    LEFT JOIN juntas_accion_comunal j ON u.id = j.id_usuario
  `;

  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Error obteniendo usuarios" });
    }
    res.json(results);
  });
});

// ========================
// POST /auth/register
// ========================
router.post("/register", (req, res) => {
  const {
    nombre,
    apellido,
    correo,
    documento,
    contrasena,
    id_rol,
    localidad,
    direccion,
    telefono,
    correo_jac,
    nombre_jac
  } = req.body;

  if (!nombre || !contrasena || !id_rol) {
    return res.status(400).json({ error: "Faltan datos obligatorios" });
  }

  const emailToUse = correo;

  // Verificar si ya existe el correo
  db.query(
    "SELECT * FROM usuarios WHERE correo = ?",
    [emailToUse],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (results.length > 0) {
        return res.status(400).json({ error: "Correo ya registrado" });
      }

      // Hashear contraseña antes de guardar
      bcrypt.hash(contrasena, 10, (errHash, hashedPassword) => {
        if (errHash) {
          return res.status(500).json({ error: "Error procesando contraseña" });
        }

        const sqlUsuario = `
          INSERT INTO usuarios (nombre, apellido, correo, contrasena, documento, id_rol)
          VALUES (?, ?, ?, ?, ?, ?)
        `;
        const userValues = [
          nombre,
          apellido || null,
          emailToUse,
          hashedPassword,
          documento || null,
          id_rol
        ];

        db.query(sqlUsuario, userValues, (errUser, resultUser) => {
          if (errUser) {
            return res.status(500).json({ error: errUser.message });
          }

          const userId = resultUser.insertId;

          if (id_rol == 3) {
            const sqlJac = `
              INSERT INTO juntas_accion_comunal (id_usuario, nombre, localidad, direccion, telefono, correo)
              VALUES (?, ?, ?, ?, ?, ?)
            `;
            const jacValues = [
              userId,
              nombre_jac || "Nombre JAC no definido",
              localidad,
              direccion,
              telefono,
              correo_jac
            ];

            db.query(sqlJac, jacValues, (errJac) => {
              if (errJac) {
                return res.status(500).json({ error: errJac.message });
              }

              return res.json({
                id: userId,
                nombre,
                correo: emailToUse,
                id_rol,
                mensaje: "JAC registrada exitosamente",
              });
            });
          } else {
            return res.json({
              id: userId,
              nombre,
              correo: emailToUse,
              id_rol,
              mensaje: "Usuario registrado exitosamente",
            });
          }
        });
      });
    }
  );
});

// ========================
// GET /auth/jac-info/:id
// ========================
router.get("/jac-info/:id", (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT j.localidad, j.direccion, j.telefono, j.correo as correo_jac, j.nombre as nombre_jac
    FROM juntas_accion_comunal j
    WHERE j.id_usuario = ?
  `;
  
  db.query(sql, [id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Error obteniendo información JAC" });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ error: "Información JAC no encontrada" });
    }
    
    res.json(results[0]);
  });
});

// ========================
// POST /auth/login (con bloqueo)
// ========================
router.post("/login", (req, res) => {
  const { correo, contrasena } = req.body;

  db.query("SELECT * FROM usuarios WHERE correo = ?", [correo], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });

    if (results.length === 0) {
      return res.status(400).json({ error: "Usuario no encontrado" });
    }

    const user = results[0];

    // ⛔ Verificar si está bloqueado
    if (user.bloqueo_hasta && new Date(user.bloqueo_hasta) > new Date()) {
      return res.status(403).json({
        error: `Cuenta bloqueada hasta ${user.bloqueo_hasta}. Intenta más tarde.`,
      });
    }

    // Comparar contraseña ingresada con la guardada (hash)
    bcrypt.compare(contrasena, user.contrasena, (errCompare, isMatch) => {
      if (errCompare) {
        return res.status(500).json({ error: "Error en la autenticación" });
      }

      if (!isMatch) {
        const nuevosIntentos = (user.intentos_fallidos || 0) + 1;

        if (nuevosIntentos >= 3) {
          db.query(
            "UPDATE usuarios SET intentos_fallidos = 0, bloqueo_hasta = NOW() + INTERVAL 5 MINUTE WHERE id = ?",
            [user.id]
          );
          return res.status(403).json({
            error: "Demasiados intentos fallidos. Intenta de nuevo en 5 minutos.",
          });
        } else {
          db.query(
            "UPDATE usuarios SET intentos_fallidos = ? WHERE id = ?",
            [nuevosIntentos, user.id]
          );
          return res.status(400).json({ error: "Contraseña incorrecta" });
        }
      }

      // ✅ Resetear intentos si es correcto
      db.query(
        "UPDATE usuarios SET intentos_fallidos = 0, bloqueo_hasta = NULL WHERE id = ?",
        [user.id]
      );

      if (user.id_rol === 3) {
        db.query(
          "SELECT localidad, direccion, telefono, nombre, correo FROM juntas_accion_comunal WHERE id_usuario = ?",
          [user.id],
          (errJac, jacResults) => {
            const jacInfo = jacResults?.[0] || {};
            return res.json({
              id: user.id,
              nombre: user.nombre,
              apellido: user.apellido,
              correo: user.correo,
              id_rol: user.id_rol,
              localidad: jacInfo.localidad,
              direccion: jacInfo.direccion,
              telefono: jacInfo.telefono,
              nombre_jac: jacInfo.nombre,
              correo_jac: jacInfo.correo
            });
          }
        );
      } else {
        res.json({
          id: user.id,
          nombre: user.nombre,
          apellido: user.apellido,
          correo: user.correo,
          id_rol: user.id_rol,
        });
      }
    });
  });
});

// ========================
// GET /auth/users
// ========================
router.get("/users", (req, res) => {
  const sql = `
    SELECT u.id, u.nombre, u.apellido, u.correo, u.id_rol,
           j.nombre AS nombre_jac, j.localidad, j.direccion, j.telefono AS telefono_jac
    FROM usuarios u
    LEFT JOIN juntas_accion_comunal j ON u.id = j.id_usuario
  `;

  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Error obteniendo usuarios" });
    }
    res.json(results);
  });
});

module.exports = router;
