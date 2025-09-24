import React, { useState, useEffect } from "react";
import "./Home.css";
import foto1 from "../assets/images/foto6.png";
import foto2 from "../assets/images/foto12.png";
import foto3 from "../assets/images/foto10.png";
import foto4 from "../assets/images/foto11.png";
import foto5 from "../assets/images/Alcantarilla tapada.jpg";
import foto6 from "../assets/images/Bache en Avenida Principal.jpg";
import foto7 from "../assets/images/Calle sin iluminación.jpg";
import foto8 from "../assets/images/Semáforo dañado.jpg";
import logoUrban from "../assets/images/logoUrban.png";
import NPC from "../components/NPC";

function Home({ goLogin, goRegister, goReport }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showGuestMsg, setShowGuestMsg] = useState(true);

  const carouselImages = [foto1, foto2, foto3, foto4];

  const recentReports = [
    { id: 1, title: "Bache en Avenida Principal", status: "En proceso", location: "Chapinero", date: "15/09/2023", image: foto6 },
    { id: 2, title: "Alcantarilla tapada", status: "Resuelto", location: "Usaquén", date: "10/09/2023", image: foto5 },
    { id: 3, title: "Semáforo dañado", status: "Pendiente", location: "Teusaquillo", date: "12/09/2023", image: foto8 },
    { id: 4, title: "Calle sin iluminación", status: "En proceso", location: "Suba", date: "14/09/2023", image: foto7 }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev === carouselImages.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(interval);
  }, [carouselImages.length]);

  const goToSlide = (index) => setCurrentSlide(index);

  const toggleMenu = () => setMenuOpen(!menuOpen);

  return (
    <div className="home-page">
      {/* MENSAJE MODO INVITADO */}
      {showGuestMsg && (
        <div className="guest-msg">
           Estás en <span>modo invitado</span>
        </div>
      )}

      {/* NAVBAR */}
      <nav className="navbar">
        <div className="logo">
          <img src={logoUrban} alt="UrbanFix Logo" className="logo-img" />
        </div>

        {/* Links */}
        <ul className={`nav-links ${menuOpen ? "open" : ""}`}>
          <li><button onClick={goLogin}>Iniciar Sesión</button></li>
          <li><button onClick={goRegister}>Registrate</button></li>
        </ul>

        {/* Hamburger */}
        <div className={`hamburger ${menuOpen ? "active" : ""}`} onClick={toggleMenu}>
          <span></span>
          <span></span>
          <span></span>
        </div>
      </nav>

      {/* CARRUSEL */}
      <section className="carousel-container">
        <div className="carousel-slides" style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
          {carouselImages.map((img, index) => (
            <div key={index} className="carousel-slide">
              <img src={img} alt={`Slide ${index + 1}`} />
              <div className="carousel-overlay">
                <p>Reporta problemas urbanos y contribuye a mejorar Bogotá</p>
              </div>
            </div>
          ))}
        </div>
        <div className="carousel-indicators">
          {carouselImages.map((_, index) => (
            <button key={index} className={index === currentSlide ? "active" : ""} onClick={() => goToSlide(index)} />
          ))}
        </div>
      </section>

      {/* CONTENIDO PRINCIPAL */}
      <main className="home-container">
        <h1>Bienvenido a <span className="highlight">UrbanFix</span></h1>
        <p>La app para reportar y solucionar baches en tu ciudad </p>
        <div className="btn-group">
          <button onClick={goRegister}>Generar reportes</button>
          <button onClick={goRegister}>Ver reportes</button>
        </div>
        <NPC goLogin={goLogin} goRegister={goRegister} />
      </main>

      {/* REPORTES */}
      <section className="recent-reports">
        <div className="section-header">
          <h2>Reportes <span className="highlight">Recientes</span></h2>
          <p>Problemas reportados por la comunidad</p>
        </div>
        <div className="reports-grid">
          {recentReports.map(r => (
            <div key={r.id} className="report-card">
              <img src={r.image} alt={r.title} className="report-image" />
              <div className="report-status" data-status={r.status}>{r.status}</div>
              <h3>{r.title}</h3>
              <div className="report-details">
                <p> {r.location}</p>
                <p> {r.date}</p>
              </div>
              <button className="view-report-btn" onClick={goRegister}>Ver detalles</button>
            </div>
          ))}
        </div>
      </section>

      <footer className="footer">
        <p>UrbanFix Creado con 💛 en Bogotá</p>
      </footer>
    </div>
  );
}

export default Home;
