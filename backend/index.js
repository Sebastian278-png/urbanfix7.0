const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const nodemailer = require("nodemailer");

dotenv.config();

const app = express(); // ✅ primero creamos app

app.use(cors());
app.use(express.json());

// Rutas
const authRoutes = require("./routes/auth");
const updateProfileRoutes = require("./routes/update-profile");
const userRoutes = require("./routes/users"); // 👈 users
const reportesRoutes = require("./routes/reportes");

app.use("/auth", authRoutes);
app.use("/auth/update-profile", updateProfileRoutes);
app.use("/users", userRoutes);
app.use("/reportes", reportesRoutes);
app.use("/uploads", express.static("uploads"));

// Nodemailer
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Ruta de prueba de correo
app.post("/auth/register", async (req, res) => {
  const { nombre, apellido, correo } = req.body;

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: correo,
    subject: "Bienvenido a UrbanFix",
    text: `Hola ${nombre} ${apellido},\n\nGracias por registrarte en UrbanFix. ¡Te damos la bienvenida!\n\nSaludos,\nEl equipo de UrbanFix`,
  };

  try {
    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: "Registro exitoso, correo enviado!" });
  } catch (error) {
    console.error("❌ Error al enviar el correo", error);
    res.status(500).json({ message: "Error al enviar el correo." });
  }
});

app.get("/", (req, res) => res.send("🌎 API UrbanFix funcionando!"));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () =>
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`)
);
