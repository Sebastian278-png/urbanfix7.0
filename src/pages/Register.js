import React, { useState, useEffect } from "react";
import "./Register.css";

function Register({ goLogin }) {
  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    correo: "",
    documento: "",
    contrasena: "",
    confirmContrasena: "",
    id_rol: 2, // backend espera id_rol, no "rol"
    localidad: "",
    direccion: "",
    telefono: "",
    correo_jac: "",
    nombre_jac: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rolAnim, setRolAnim] = useState(false);

  // Función para capitalizar nombre/apellido
  const capitalize = (str) => {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  // Función para validar sólo letras y espacios (incluye acentos y eñes)
  const validarSoloLetras = (str) => {
    return /^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s]*$/.test(str);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Validar sólo letras en nombre y apellido
    if ((name === "nombre" || name === "apellido") && !validarSoloLetras(value)) {
      // No actualizar el estado si no pasa la validación
      return;
    }

    setFormData({ ...formData, [name]: value });
  };

  const handleRolChange = (rol) => {
    setFormData({ ...formData, id_rol: rol });
    setRolAnim(true);
  };

  useEffect(() => {
    if (rolAnim) {
      const timer = setTimeout(() => setRolAnim(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [rolAnim]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (formData.contrasena !== formData.confirmContrasena) {
      alert("Las contraseñas no coinciden");
      setIsSubmitting(false);
      return;
    }

    // Validación final para nombre y apellido
    if (!validarSoloLetras(formData.nombre) || !validarSoloLetras(formData.apellido)) {
      alert("El nombre y apellido sólo deben contener letras y espacios.");
      setIsSubmitting(false);
      return;
    }

    const documentoLimpio = formData.documento.replace(/\D/g, "");
    if (documentoLimpio.length !== 10) {
      alert("El documento debe contener exactamente 10 dígitos numéricos");
      setIsSubmitting(false);
      return;
    }

    // Capitalizar nombre y apellido antes de enviar
    const nombreCapitalizado = capitalize(formData.nombre);
    const apellidoCapitalizado = capitalize(formData.apellido);

    try {
      const res = await fetch("http://localhost:4000/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreCapitalizado,
          apellido: apellidoCapitalizado,
          correo: formData.correo,
          documento: formData.documento,
          contrasena: formData.contrasena,
          id_rol: formData.id_rol,
          localidad: formData.id_rol === 3 ? formData.localidad : "",
          direccion: formData.id_rol === 3 ? formData.direccion : "",
          telefono: formData.id_rol === 3 ? formData.telefono : "",
          correo_jac: formData.id_rol === 3 ? formData.correo_jac : "",
          nombre_jac: formData.id_rol === 3 ? formData.nombre_jac : "",
          // captcha eliminado
        }),
      });

      if (res.ok) {
        const data = await res.json();
        alert("✅ Registro exitoso. ¡Te hemos enviado un correo de confirmación!");
        goLogin(); // Redirigir al login
      } else {
        const errorData = await res.json();
        alert("❌ Error: " + (errorData.error || "No se pudo registrar"));
      }
    } catch (error) {
      alert("❌ Error al conectar con el servidor");
      console.error("Error fetch registro:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="register-container">
      <nav className="navbar">
        <div className="logo"><span>UrbanFix</span></div>
        <ul className="nav-links">
          <li><button onClick={() => window.location.href = "/"}>Inicio</button></li>
          <li><button onClick={goLogin}>Iniciar sesión</button></li>
        </ul>
        <div
          className="hamburger"
          onClick={() => {
            document.querySelector(".nav-links").classList.toggle("open");
            document.querySelector(".hamburger").classList.toggle("active");
          }}
        >
          <span></span><span></span><span></span>
        </div>
      </nav>

      <div className="register-card full-screen">
        <h2>Crear Cuenta</h2>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <input
              type="text"
              name="nombre"
              placeholder="Nombre"
              value={formData.nombre}
              onChange={handleChange}
              required
            />
          </div>
          <div className="input-group">
            <input
              type="text"
              name="apellido"
              placeholder="Apellido"
              value={formData.apellido}
              onChange={handleChange}
              required
            />
          </div>
          <div className="input-group">
            <input
              type="email"
              name="correo"
              placeholder="Correo electrónico"
              value={formData.correo}
              onChange={handleChange}
              required
            />
          </div>
          <div className="input-group">
            <input
              type="text"
              name="documento"
              placeholder="Documento"
              value={formData.documento}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group rol-select">
            <label>Registrarse como:</label>
            <div className="rol-buttons">
              <button
                type="button"
                className={formData.id_rol === 2 ? "active" : ""}
                onClick={() => handleRolChange(2)}
              >
                Ciudadano
              </button>
              <button
                type="button"
                className={formData.id_rol === 3 ? "active" : ""}
                onClick={() => handleRolChange(3)}
              >
                JAC
              </button>
            </div>
            <div
              className={`rol-efecto ${
                formData.id_rol === 2 ? "ciudadano" : "jac"
              } ${rolAnim ? "active" : ""}`}
            >
              {formData.id_rol === 2 ? "C" : "J"}
            </div>
          </div>

          {formData.id_rol === 3 && (
            <>
              <div className="input-group">
                <input
                  type="text"
                  name="nombre_jac"
                  placeholder="Nombre de la JAC"
                  value={formData.nombre_jac}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="input-group">
                <input
                  type="text"
                  name="localidad"
                  placeholder="Localidad"
                  value={formData.localidad}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="input-group">
                <input
                  type="text"
                  name="direccion"
                  placeholder="Dirección"
                  value={formData.direccion}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="input-group">
                <input
                  type="text"
                  name="telefono"
                  placeholder="Teléfono"
                  value={formData.telefono}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="input-group">
                <input
                  type="email"
                  name="correo_jac"
                  placeholder="Correo JAC"
                  value={formData.correo_jac}
                  onChange={handleChange}
                  required
                />
              </div>
            </>
          )}

          <div className="input-group password-group">
            <input
              type={showPassword ? "text" : "password"}
              name="contrasena"
              placeholder="Contraseña"
              value={formData.contrasena}
              onChange={handleChange}
              required
            />
            <span
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "🙈" : "👁️"}
            </span>
          </div>
          <div className="input-group password-group">
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmContrasena"
              placeholder="Confirmar contraseña"
              value={formData.confirmContrasena}
              onChange={handleChange}
              required
            />
            <span
              className="password-toggle"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? "🙈" : "👁️"}
            </span>
          </div>

          <button
            type="submit"
            className="register-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Registrando..." : "Registrarse"}
          </button>

          <p className="login-text">
            ¿Ya tienes cuenta? <span onClick={goLogin}>Iniciar sesión</span>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Register;
