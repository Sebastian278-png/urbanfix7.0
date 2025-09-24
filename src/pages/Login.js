import React, { useState, useRef, useEffect } from "react";
import "./Login.css";

function Login({ onNavigate }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const cardRef = useRef(null);
  const formRef = useRef(null);

  // Partículas de fondo
  useEffect(() => {
    const createParticle = () => {
      if (!cardRef.current) return;

      const particle = document.createElement("div");
      particle.style.cssText = `
        position: absolute;
        width: 2px;
        height: 2px;
        background: rgba(255, 214, 0, 0.5);
        border-radius: 50%;
        pointer-events: none;
        z-index: 1;
      `;

      const cardRect = cardRef.current.getBoundingClientRect();
      const x = cardRect.left + Math.random() * cardRect.width;
      const y = cardRect.top + Math.random() * cardRect.height;
      particle.style.left = `${x}px`;
      particle.style.top = `${y}px`;
      document.querySelector(".login-container").appendChild(particle);

      const anim = particle.animate(
        [
          { transform: "translateY(0)", opacity: 1 },
          {
            transform: `translateY(${-Math.random() * 60 - 20}px) translateX(${
              Math.random() * 40 - 20
            }px)`,
            opacity: 0,
          },
        ],
        {
          duration: Math.random() * 3000 + 2000,
          easing: "cubic-bezier(0.25, 0.1, 0.25, 1)",
        }
      );

      anim.onfinish = () => particle.remove();
    };

    const particleInterval = setInterval(createParticle, 300);
    return () => clearInterval(particleInterval);
  }, []);

  // Validación
  const validateForm = () => {
    const newErrors = {};
    if (!email.trim()) newErrors.email = "El correo electrónico es requerido";
    else if (!/\S+@\S+\.\S+/.test(email))
      newErrors.email = "El correo electrónico no es válido";
    if (!password.trim()) newErrors.password = "La contraseña es requerida";
    else if (password.length < 6)
      newErrors.password = "La contraseña debe tener al menos 6 caracteres";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit login
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      if (formRef.current) {
        formRef.current.classList.add("shake");
        setTimeout(() => formRef.current?.classList.remove("shake"), 500);
      }
      return;
    }

    // Ya no verificamos captcha aquí

    setIsLoading(true);
    try {
      const res = await fetch("http://localhost:4000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo: email,
          contrasena: password,
          // captcha removido
        }),
      });

      const data = await res.json();

      if (res.ok) {
        let usuario = {
          nombre: data.nombre,
          apellido: data.apellido,
          correo: data.correo,
          id_rol: data.id_rol,
        };

        if (data.id_rol === 3 && data.id) {
          try {
            const jacRes = await fetch(
              `http://localhost:4000/auth/jac-info/${data.id}`
            );
            if (jacRes.ok) {
              const jacData = await jacRes.json();
              usuario = { ...usuario, ...jacData };
            }
          } catch (error) {
            console.error("Error obteniendo información JAC:", error);
          }
        }

        let rolTexto = "";
        switch (data.id_rol) {
          case 1:
            rolTexto = "Administrador";
            break;
          case 2:
            rolTexto = "Ciudadano";
            break;
          case 3:
            rolTexto = "JAC";
            break;
          default:
            rolTexto = "Usuario";
        }

        alert(`Bienvenido, ${usuario.nombre}! Iniciaste sesión como ${rolTexto}.`);

        if (data.id_rol === 1) {
          onNavigate("admin", { user: usuario });
        } else if (data.id_rol === 2) {
          onNavigate("home", { user: usuario });
        } else if (data.id_rol === 3) {
          onNavigate("jac", { user: usuario });
        } else {
          onNavigate("home", { user: usuario });
        }
      } else {
        setErrors({ submit: data.error || "Error en el inicio de sesión" });
      }
    } catch (error) {
      console.error(error);
      setErrors({ submit: "Error al conectar con el servidor" });
    } finally {
      setIsLoading(false);
    }
  };

  // Navegación manual
  const handleNavigation = (page) => {
    if (onNavigate) {
      if (cardRef.current) {
        cardRef.current.classList.add("fade-out");
        setTimeout(() => onNavigate(page), 300);
      } else {
        onNavigate(page);
      }
    }
  };

  return (
    <div className="login-container">
      <nav className="navbar">
        <div className="logo">
          <span>UrbanFix</span>
        </div>
        <ul className="nav-links">
          <li>
            <button onClick={() => handleNavigation("home")}>Inicio</button>
          </li>
          <li>
            <button onClick={() => handleNavigation("register")}>Registrarse</button>
          </li>
        </ul>
        <div
          className="hamburger"
          onClick={() => {
            document.querySelector(".nav-links").classList.toggle("open");
            document.querySelector(".hamburger").classList.toggle("active");
          }}
        >
          <span></span>
          <span></span>
          <span></span>
        </div>
      </nav>

      <div className="login-card" ref={cardRef}>
        <h2>Iniciar Sesión</h2>
        <form onSubmit={handleSubmit} ref={formRef}>
          <div className="input-group">
            <input
              type="email"
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={errors.email ? "error" : ""}
            />
            {errors.email && (
              <span className="error-message">{errors.email}</span>
            )}
          </div>
          <div className="input-group">
            <input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={errors.password ? "error" : ""}
            />
            {errors.password && (
              <span className="error-message">{errors.password}</span>
            )}
          </div>

          {/* reCAPTCHA eliminado */}

          {errors.submit && (
            <div className="error-message submit-error">{errors.submit}</div>
          )}
          <button
            type="submit"
            className="login-button"
            disabled={isLoading}
          >
            {isLoading ? "Cargando..." : "Ingresar"}
          </button>
          <div className="register-link">
            <p>
              ¿No tienes una cuenta?{" "}
              <span
                role="button"
                tabIndex={0}
                onClick={() => handleNavigation("register")}
                onKeyPress={(e) => {
                  if (e.key === "Enter") handleNavigation("register");
                }}
              >
                Regístrate ahora
              </span>
            </p>
          </div>
        </form>
        <div className="login-footer">
          <p>UrbanFix</p>
        </div>
      </div>
    </div>
  );
}

export default Login;
