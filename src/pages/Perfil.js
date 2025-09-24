import React, { useState } from "react";
import "./Perfil.css";
import defaultAvatar from '../assets/images/logoUrban.png';

export default function Perfil({ user, onUpdateUser, goBack }) {
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    id: user.id,
    name: user.name,
    zone: user.zone,
    avatar: user.avatar,
    password: ""
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleAvatar = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setForm(f => ({ ...f, avatar: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!form.name) return alert("Nombre es obligatorio");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:4000/auth/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: form.id,
          nombre: form.name,
          contrasena: form.password,
          avatar: form.avatar
        })
      });

      const data = await res.json();

      if (data.success) {
        alert("Perfil actualizado correctamente");
        onUpdateUser(form);
        setEditMode(false);
      } else {
        alert("Error: " + data.error);
      }
    } catch (err) {
      alert("Error al conectarse con el servidor: " + err.message);
    }
    setLoading(false);
  };

  return (
    <div className="perfil-wrap">
      <h2>Mi Perfil</h2>
      <div className="perfil-card">
        <div className="perfil-avatar">
          <img src={form.avatar || defaultAvatar} alt="avatar" />
          {editMode && <input type="file" accept="image/*" onChange={handleAvatar} />}
        </div>
        <div className="perfil-info">
          <label>Nombre</label>
          {editMode ? (
            <input type="text" name="name" value={form.name} onChange={handleChange} />
          ) : (<p>{form.name}</p>)}

          <label>Zona</label>
          <p>{form.zone}</p>

          <label>Contraseña</label>
          {editMode ? (
            <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Nueva contraseña" />
          ) : (<p>********</p>)}
        </div>
      </div>

      <div className="perfil-actions">
        {editMode ? (
          <>
            <button className="btn secondary" onClick={() => setEditMode(false)}>Cancelar</button>
            <button className="btn" onClick={handleSave} disabled={loading}>
              {loading ? "Guardando..." : "Guardar"}
            </button>
          </>
        ) : (
          <>
            <button className="btn" onClick={() => setEditMode(true)}>Editar Perfil</button>
            {goBack && <button className="btn secondary" onClick={goBack}>Volver</button>}
          </>
        )}
      </div>
    </div>
  );
}
