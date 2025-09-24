import React, { useState, useEffect } from "react";
import "./Admin.css";
import UserManagement from "../components/UserManagement";

function Admin() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminName, setAdminName] = useState("Administrador");
  const [activeSection, setActiveSection] = useState("panel"); // panel | reportes | usuarios

  // Cargar el nombre del admin desde localStorage al montar el componente
  useEffect(() => {
    const nombreGuardado = localStorage.getItem("adminName");
    if (nombreGuardado) {
      setAdminName(nombreGuardado);
    }
  }, []);

  const [reportes, setReportes] = useState([
    { id: 1, titulo: "Bache en la calle 12", estado: "Pendiente", comentario: "En revisión" },
    { id: 2, titulo: "Luz dañada en el parque", estado: "Pendiente", comentario: "Esperando respuesta JAC" },
    { id: 3, titulo: "Basura acumulada", estado: "Resuelto", comentario: "Solucionado por la JAC" },
  ]);

  const resolverReporte = (id) => {
    setReportes(reportes.map(r =>
      r.id === id ? { ...r, estado: "Resuelto", comentario: "Marcado como resuelto por admin" } : r
    ));
  };

  const eliminarReporte = (id) => {
    setReportes(reportes.filter(r => r.id !== id));
  };

  return (
    <div className="admin-page">
      {/* HEADER */}
      <header>
        <h1>UrbanFix - Administrador</h1>
        <div className="perfil">
          <span>👤 {adminName}</span>
          <img src="https://via.placeholder.com/40" alt="Perfil" />
          <button className="menu-btn" onClick={() => setMenuOpen(true)}>☰</button>
        </div>
      </header>

      {/* SIDEBAR */}
      <aside className={`sidebar ${menuOpen ? "active" : ""}`}>
        <span className="close-btn" onClick={() => setMenuOpen(false)}>×</span>
        <button className="sidebar-btn" onClick={() => setActiveSection("panel")}>Panel de Control</button>
        <button className="sidebar-btn" onClick={() => setActiveSection("reportes")}>Gestión de Reportes</button>
        <button className="sidebar-btn" onClick={() => setActiveSection("usuarios")}>Gestión de Usuarios</button>
        <a href="/">Volver al inicio</a>
        <a href="/logout">Cerrar sesión</a>
      </aside>
      <div className={`overlay ${menuOpen ? "active" : ""}`} onClick={() => setMenuOpen(false)}></div>

      {/* MAIN */}
      <main className="contenido">
        {/* PANEL */}
        {activeSection === "panel" && (
          <>
            <h2>Panel de Control</h2>
            <div className="stats">
              <div className="stat-card">
                <h3>Reportes Totales</h3>
                <p>{reportes.length}</p>
              </div>
              <div className="stat-card">
                <h3>Reportes Resueltos</h3>
                <p>{reportes.filter(r => r.estado === "Resuelto").length}</p>
              </div>
              <div className="stat-card">
                <h3>Reportes Pendientes</h3>
                <p>{reportes.filter(r => r.estado === "Pendiente").length}</p>
              </div>
            </div>
          </>
        )}

        {/* REPORTES */}
        {activeSection === "reportes" && (
          <>
            <h2>Gestión de Reportes</h2>
            {reportes.map(r => (
              <div key={r.id} className="card">
                <h3>{r.titulo}</h3>
                <p><strong>Estado:</strong> {r.estado}</p>
                <p><strong>Comentario JAC:</strong> {r.comentario}</p>
                {r.estado === "Pendiente" && (
                  <>
                    <button onClick={() => resolverReporte(r.id)}>✅ Marcar como Resuelto</button>
                    <button onClick={() => eliminarReporte(r.id)}>🗑️ Eliminar</button>
                  </>
                )}
              </div>
            ))}
          </>
        )}

        {/* USUARIOS */}
        {activeSection === "usuarios" && <UserManagement />}
      </main>
    </div>
  );
}

export default Admin;
