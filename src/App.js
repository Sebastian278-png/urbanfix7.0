import React, { useState } from "react";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Report from "./pages/Report";
import Perfil from "./pages/Perfil";
import Admin from "./pages/Admin"; // 👈 Admin
import Jac from "./pages/Jac"; // 👈 JAC

function App() {
  const [page, setPage] = useState("home");
  const [userLoggedIn, setUserLoggedIn] = useState(null);

  // 🔹 Normaliza usuario y redirige según rol
  const handleNavigate = (newPage, params) => {
    if (params?.user) {
      const normalizedUser = {
        id: params.user.id,
        name: params.user.name || params.user.nombre || "Usuario",
        apellido: params.user.apellido || "",
        correo: params.user.correo || "",
        id_rol: params.user.id_rol || 0,
        avatar: params.user.avatar || null,
        zone: params.user.zone || "Bogotá - Suba",
      };
      setUserLoggedIn(normalizedUser);

      // Redirecciones por rol
      if (normalizedUser.id_rol === 1) {
        setPage("admin"); // 👉 Admin
        return;
      }
      if (normalizedUser.id_rol === 2) {
        setPage("report"); // 👉 Ciudadano = Report.js
        return;
      }
      if (normalizedUser.id_rol === 3) {
        setPage("jac"); // 👉 JAC
        return;
      }
    }
    setPage(newPage);
  };

  return (
    <div>
      {/* Página inicial */}
      {page === "home" && (
        <Home
          goLogin={() => setPage("login")}
          goRegister={() => setPage("register")}
          goReport={() => setPage("report")}
        />
      )}

      {/* Login */}
      {page === "login" && (
        <Login onNavigate={(p, params) => handleNavigate(p, params)} />
      )}

      {/* Registro */}
      {page === "register" && <Register goLogin={() => setPage("login")} />}

      {/* Reportes (ciudadano) */}
      {page === "report" && (
        <Report
          goHome={() => setPage("home")}
          goPerfil={() => setPage("perfil")}
          user={
            userLoggedIn || {
              id: 0,
              name: "Invitado",
              apellido: "",
              correo: "",
              id_rol: 2,
              avatar: null,
              zone: "Bogotá - Suba",
            }
          }
        />
      )}

      {/* Perfil */}
      {page === "perfil" && (
        <Perfil
          user={
            userLoggedIn || {
              id: 0,
              name: "Invitado",
              apellido: "",
              correo: "",
              id_rol: 2,
              avatar: null,
              zone: "Bogotá - Suba",
            }
          }
          onUpdateUser={(updatedUser) => setUserLoggedIn(updatedUser)}
          goBack={() => setPage("report")}
        />
      )}

      {/* Admin */}
      {page === "admin" && (
        <Admin goHome={() => setPage("home")} user={userLoggedIn} />
      )}

      {/* JAC */}
      {page === "jac" && (
        <Jac
          goHome={() => setPage("home")}
          goReportes={() => setPage("report")}
          user={userLoggedIn}
        />
      )}
    </div>
  );
}

export default App;
