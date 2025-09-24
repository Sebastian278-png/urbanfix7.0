const express = require("express");
const router = express.Router();
const db = require("../config/database");
const bcrypt = require("bcryptjs");

// Ruta para actualizar perfil
router.post("/", async (req, res) => {
  const { id, nombre, contrasena, avatar } = req.body;

  if (!id) return res.status(400).json({ success: false, error: "Falta el ID del usuario" });

  try {
    let passwordHash = null;

    if (contrasena && contrasena.length > 0) {
      const salt = await bcrypt.genSalt(10);
      passwordHash = await bcrypt.hash(contrasena, salt);
    }

    let query = "UPDATE usuarios SET nombre = ?";
    const params = [nombre];

    if (passwordHash) {
      query += ", contrasena = ?";
      params.push(passwordHash);
    }

    if (avatar) {
      query += ", avatar = ?";
      params.push(avatar);
    }

    query += " WHERE id = ?";
    params.push(id);

    db.query(query, params, (err, result) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true, message: "Perfil actualizado correctamente" });
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;