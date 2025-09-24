import React, { useState } from "react";
import "./Jac.css";

function Jac({ goHome, goReportes, user }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const [reportes, setReportes] = useState([
    { id: 1, titulo: "Hueco en la carrera 15", usuario: "Juan Pérez", estado: "Pendiente" },
    { id: 2, titulo: "Luminaria dañada", usuario: "María Gómez", estado: "En revisión" },
  ]);

  const cambiarEstado = (id, nuevoEstado) => {
    setReportes((prev) =>
      prev.map((r) => (r.id === id ? { ...r, estado: nuevoEstado } : r))
    );
  };

  const handleLogout = () => {
    window.location.href = "/logout";
  };

  return (
    <div className={`jac-page ${menuOpen ? "sidebar-open" : ""}`}>
      {/* HEADER */}
      <header className="site-header">
        <div className="header-left">
          <button
            className="menu-btn"
            aria-label="Abrir menú"
            onClick={() => setMenuOpen(true)}
          >
            ☰
          </button>
          <h1 className="brand">UrbanFix</h1>
        </div>

        <nav className="top-nav" aria-label="Navegación superior">
          <button className="nav-link" onClick={goHome}>Inicio</button>
          <button className="nav-link" onClick={goReportes}>Reportes</button>

          <div className="perfil">
            <img src="https://via.placeholder.com/40" alt="Perfil" />
            <span className="perfil-nombre">{user?.name ?? "Junta"}</span>
          </div>
        </nav>
      </header>

      {/* SIDEBAR */}
      <aside className={`sidebar ${menuOpen ? "active" : ""}`} aria-hidden={!menuOpen}>
        <button
          className="close-btn"
          aria-label="Cerrar menú"
          onClick={() => setMenuOpen(false)}
        >
          ×
        </button>

        <nav className="sidebar-nav" aria-label="Menú lateral">
          <button className="sidebar-item" onClick={() => setMenuOpen(false)}>
            Perfil JAC
          </button>
          <button className="sidebar-item" onClick={() => setMenuOpen(false)}>
            Configuración
          </button>
          <button
            className="sidebar-item"
            onClick={() => {
              setMenuOpen(false);
              goReportes();
            }}
          >
            Ir a zona de reportes
          </button>
          <button
            className="sidebar-item"
            onClick={() => {
              setMenuOpen(false);
              goHome();
            }}
          >
            Volver al inicio
          </button>
          <button className="sidebar-item logout" onClick={handleLogout}>
            Cerrar sesión
          </button>
        </nav>
      </aside>

      {/* OVERLAY */}
      <div
        className={`overlay ${menuOpen ? "active" : ""}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden={!menuOpen}
      />

      {/* MAIN */}
      <main className="contenido" role="main">
        <h2>Reportes de la comunidad</h2>

        <section className="cards-grid" aria-live="polite">
          {reportes.map((rep) => (
            <article className="card" key={rep.id}>
              <h3>{rep.titulo}</h3>
              <p><strong>Usuario:</strong> {rep.usuario}</p>
              <p>
                <strong>Estado:</strong>{" "}
                <span
                  className={`estado ${rep.estado.replace(/\s/g, "").toLowerCase()}`}
                >
                  {rep.estado}
                </span>
              </p>

              <div className="card-actions">
                {rep.estado === "Pendiente" && (
                  <button onClick={() => cambiarEstado(rep.id, "En revisión")}>
                    Marcar como en revisión
                  </button>
                )}
                {rep.estado === "En revisión" && (
                  <button onClick={() => cambiarEstado(rep.id, "Resuelto")}>
                    Marcar como resuelto
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>
      </main>

      {/* FOOTER */}
      <footer className="site-footer">
        <div>© {new Date().getFullYear()} UrbanFix - Junta de Acción Comunal</div>
        <nav className="footer-nav" aria-label="Navegación pie de página">
          <button className="footer-link" onClick={goHome}>Inicio</button>
          <button className="footer-link" onClick={goReportes}>Reportes</button>
          <button
            className="footer-link"
            onClick={() => (window.location.href = "/privacy")}
          >
            Privacidad
          </button>
        </nav>
      </footer>
    </div>
  );
}

export default Jac;
