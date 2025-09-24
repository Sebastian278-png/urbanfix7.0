import React, { useEffect, useState } from "react";
import "./Report.css"; 
import logoUrban from '../assets/images/logoUrban.png';

export default function Report({ goHome, goPerfil, user = { id:1, name: 'Jhon Gomez', avatar: null, zone: 'Bogotá ' } }) {

  const [reports, setReports] = useState(() => {
    const base = [];
    for (let i = 1; i <= 11; i++) {
      base.push({
        id: i,
        location: `Calle ${i} # ${10 + i}`,
        severity: i % 3 === 0 ? 'Alta' : i % 3 === 1 ? 'Media' : 'Baja',
        desc: 'Bache profundo en la vía que afecta el tráfico y representa riesgo para motos y peatones.',
        img: null,
        video: null,
        coords: null
      });
    }
    return base;
  });

  const [menuOpen, setMenuOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [mapCenter, setMapCenter] = useState({ lat: 4.711, lon: -74.072 });
  const [newReport, setNewReport] = useState({ location:'', severity:'Media', desc:'', files:[], coords:null });
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setWelcomeOpen(false), 12000);
    return () => clearTimeout(t);
  }, []);

  const toggleMenu = () => setMenuOpen(v => !v);
  const openAdd = () => setAddOpen(true);
  const closeAdd = () => { 
    setAddOpen(false); 
    setNewReport({ location:'', severity:'Media', desc:'', files:[], coords:null }); 
  };

  const handleFileChange = (e) => { 
    setNewReport(n => ({...n, files: Array.from(e.target.files)})); 
  };

  const locateMe = () => {
    if (!navigator.geolocation){ alert('Geolocalización no soportada'); return }
    navigator.geolocation.getCurrentPosition(pos=>{
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      setMapCenter({ lat, lon });
      setNewReport(n => ({ ...n, coords: { lat, lon }, location: `Lat: ${lat.toFixed(5)}, Lon: ${lon.toFixed(5)}` }));
    }, err=>{
      alert('No fue posible obtener la ubicación: '+err.message);
    }, { enableHighAccuracy: true });
  };

  const mapSeverityToTipo = (sev) => {
    switch(sev) {
      case "Alta": return 1;
      case "Media": return 2;
      case "Baja": return 3;
      default: return 2;
    }
  };

  const submitReport = async (e) => {
    e.preventDefault();
    if (!newReport.files || newReport.files.length === 0){
      alert('Por favor agrega al menos una foto o video del bache.');
      return;
    }

    try {
      const formData = new FormData();
      formData.append("descripcion", newReport.desc);
      formData.append("ubicacion", newReport.location);
      formData.append("id_usuario", user.id);
      formData.append("id_tipo_bache", mapSeverityToTipo(newReport.severity));

      newReport.files.forEach(file => formData.append("files", file));

      // ✅ AGREGADO: Debugging completo
      console.log("📤 Enviando reporte...", {
        descripcion: newReport.desc,
        ubicacion: newReport.location,
        id_usuario: user.id,
        id_tipo_bache: mapSeverityToTipo(newReport.severity),
        archivos: newReport.files.length,
        severidadSeleccionada: newReport.severity
      });

      // ✅ AGREGADO: Mostrar todos los campos del FormData
      for (let [key, value] of formData.entries()) {
        console.log(`🔑 ${key}:`, value);
      }

      const res = await fetch("http://localhost:4000/reportes", {
        method: "POST",
        body: formData
      });

      const data = await res.json();
      
      // ✅ AGREGADO: Log de respuesta del servidor
      console.log("📥 Respuesta del servidor:", data);
      console.log("📊 Status de la respuesta:", res.status);

      if (!data.success) {
        alert("❌ Error al enviar el reporte: " + data.message);
        return;
      }

      // Aquí creamos URL temporal para la imagen o video
      const firstFile = newReport.files[0];
      let imgUrl = null;
      let videoUrl = null;

      if (firstFile) {
        if (firstFile.type.startsWith('image/')) {
          imgUrl = URL.createObjectURL(firstFile);
        } else if (firstFile.type.startsWith('video/')) {
          videoUrl = URL.createObjectURL(firstFile);
        }
      }

      const r = { 
        id: data.id,
        location: newReport.location,
        severity: newReport.severity,
        desc: newReport.desc,
        img: imgUrl,
        video: videoUrl,
        coords: newReport.coords
      };

      setReports([r, ...reports]);
      closeAdd();
      alert("✅ Reporte enviado correctamente!");

    } catch (err) {
      // ✅ AGREGADO: Error más detallado
      console.error("❌ Error completo al enviar reporte:", err);
      console.error("📋 Detalles del error:", {
        message: err.message,
        stack: err.stack,
        name: err.name
      });
      alert("❌ Error al enviar el reporte: " + err.message);
    }
  };

  const openInOSM = (lat, lon) => {
    window.open(`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=18/${lat}/${lon}`, '_blank');
  };

  const osmEmbedSrc = (lat, lon) => {
    const bbox = `${lon-0.005}%2C${lat-0.005}%2C${lon+0.005}%2C${lat+0.005}`;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lon}`;
  };

  const handleLogout = () => { window.location.href = "/"; };

  const filteredReports = reports.filter(r => 
    r.severity.toLowerCase().includes(filter.toLowerCase())
  );

  const ReportCard = ({ report }) => (
    <div className="report-card">
      <div className="media">
        {report.img ? (
          <img src={report.img} alt="foto" />
        ) : report.video ? (
          <video controls width="100%" style={{ maxHeight: '200px' }}>
            <source src={report.video} type="video/mp4" />
            Tu navegador no soporta el video.
          </video>
        ) : (
          <div style={{padding:18,textAlign:'center'}}>
            <svg width="78" height="78" viewBox="0 0 24 24" fill="none">
              <path d="M3 13c0-1.1.9-2 2-2h2l1-2 2 3h6l2 3h2c1.1 0 2-.9 2-2v6H3v-6z" fill="#2b2b2b"/>
            </svg>
            <div style={{marginTop:8,color:'var(--muted)', fontSize:'12px'}}>Sin foto</div>
          </div>
        )}
      </div>
      <div className="meta-row">
        <div className="left">
          <div style={{fontWeight:800, fontSize:'14px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{report.location}</div>
          <div className="small" style={{fontSize:'12px', color:'var(--muted)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>
            ID: {report.id} • {report.desc?.slice(0,50)}{report.desc && report.desc.length>50 ? '...':''}
          </div>
        </div>
        <div className={`severity ${report.severity}`} style={{flexShrink:0}}>{report.severity}</div>
      </div>
      <div className="desc" style={{fontSize:'13px', overflow:'hidden', textOverflow:'ellipsis', maxHeight:'42px'}}>{report.desc}</div>
      <div className="report-footer">
        <div className="small" style={{fontSize:'12px'}}>Reportado hace 2 horas</div>
        <div className="buttons-row">
          <button className="loc-btn" onClick={()=>{ report.coords ? setMapCenter(report.coords) : alert('No hay coordenadas'); }}>
             Ver ubicación
          </button>
          <button className="loc-btn" onClick={()=>{ report.coords ? openInOSM(report.coords.lat, report.coords.lon) : alert('No hay coordenadas'); }}>
             Abrir mapa
          </button>
          <button className="loc-btn search-btn" onClick={()=>alert('Ver detalles del reporte')}>
            {/* Aquí podrías agregar icono o texto */}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="rf-wrap">
      <header className="rf-header">
        <div className="rf-logo" onClick={goHome}>
          <img src={logoUrban} alt="UrbanFix Logo" className="logo-square" />
          <div className="rf-title">UrbanFix</div>
        </div>
        <input
          type="text"
          placeholder="Buscar por severidad: Alta, Media, Baja..."
          value={filter}
          onChange={e=>setFilter(e.target.value)}
          style={{
            marginLeft:20, padding:'6px 10px', borderRadius:8, border:'1px solid rgba(255,255,255,0.1)',
            background:'#111', color:'#fff', flex:1, maxWidth:250
          }}
        />
        <div className="rf-user">
          {user.avatar ? <img src={user.avatar} alt="avatar"/> : <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=ffd600&color=000&rounded=true&size=128`} alt="avatar" />}
          <div className="meta">
            <div className="name">{user.name}</div>
            <div className="zone">{user.zone}</div>
          </div>
          <button className="rf-hamburger" onClick={toggleMenu} aria-label="menu">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M3 6h18M3 12h18M3 18h18" stroke="#fff" strokeWidth="1.6" strokeLinecap="round"/></svg>
          </button>
        </div>
        <div className={`rf-menu ${menuOpen? 'show':''}`} role="menu">
          <button onClick={goPerfil}>Perfil</button>
          <button onClick={()=>alert('Ver reportes')}>Ver reportes</button>
          <button onClick={()=>alert('Notificaciones')}>Notificaciones</button>
          <button onClick={()=>alert('Ajustes')}>Ajustes</button>
          <button onClick={handleLogout}>Cerrar sesión</button>
        </div>
      </header>

      <section className="rf-hero">
        <div className="rf-intro">
          <h2>Reportes de Baches</h2>
          <p>Bienvenido a UrbanFix — visualiza y reporta baches con ubicación exacta, fotos o videos.</p>
          <div className="rf-actions">
            <button className="btn report-btn" onClick={openAdd}>Nuevo reporte</button>
            <button className="btn secondary" onClick={locateMe}>Mi ubicación</button>
          </div>
        </div>
      </section>

      <div className="rf-grid">
        <div className="reports-list">
          <h3>Últimos reportes</h3>
          <div className="cards">
            {filteredReports.length > 0 ? filteredReports.map(r => <ReportCard key={r.id} report={r} />) : (
              <div style={{padding:20, color:'var(--muted)'}}>No hay reportes con esa severidad.</div>
            )}
          </div>
        </div>

        <aside className="map-panel">
          <iframe title="map" className="map-embed" src={osmEmbedSrc(mapCenter.lat, mapCenter.lon)}></iframe>
        </aside>
      </div>

      {welcomeOpen && (
        <div className="welcome-backdrop">
          <div className="welcome-modal">
            <div className="welcome-logo">
              <img src={logoUrban} alt="UrbanFix Logo" style={{width:'80px', height:'80px'}} />
            </div>
            <div className="left">
              <h3>Bienvenidos a Zona Reportes</h3>
            </div>
            <button className="close-x" onClick={() => setWelcomeOpen(false)}>×</button>
          </div>
        </div>
      )}

      {addOpen && (
        <div className="add-modal">
          <div className="sheet">
            <h3>Nuevo reporte</h3>
            <button className="close-x" onClick={closeAdd}>×</button>
            <form onSubmit={submitReport}>
              <div className="field location-field">
                <label>Ubicación *</label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    value={newReport.location}
                    onChange={e => setNewReport(n => ({ ...n, location: e.target.value }))}
                    required
                    placeholder="Ej: Calle 123 #45-67"
                  />
                  <button type="button" className="btn secondary locate-btn" onClick={locateMe}>📍 Mi ubicación</button>
                </div>
              </div>
              <div className="field">
                <label>Severidad</label>
                <select value={newReport.severity} onChange={e=>setNewReport(n=>({...n, severity:e.target.value}))}>
                  <option>Alta</option><option>Media</option><option>Baja</option>
                </select>
              </div>
              <div className="field">
                <label>Descripción</label>
                <textarea value={newReport.desc} onChange={e=>setNewReport(n=>({...n, desc:e.target.value}))} rows={4}/>
              </div>
              <div className="field">
                <label>Fotos / Videos *</label>
                <input type="file" accept="image/*,video/*" multiple onChange={handleFileChange}/>
              </div>
              <div style={{display:'flex',gap:8,justifyContent:'flex-end',marginTop:12}}>
                <button type="button" className="btn secondary" onClick={closeAdd}>Cancelar</button>
                <button className="btn">Enviar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}