import { useState } from 'react';
import { useNavigate } from 'react-router';
import { C } from '../lib/constants';
import { Header } from '../components/ui/Shared';
import { toast } from 'sonner';

export default function EditProfile() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nombre: 'Emmanuel',
    apellido: 'García',
    correo: 'emmanuel@email.com',
    telefono: '+52 81 1234 5678',
    empresa: 'AquaLab MX',
    rol: 'Administrador',
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (key: string, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success('Perfil actualizado correctamente');
      navigate('/account');
    }, 800);
  };

  const fields = [
    { key: 'nombre', label: 'NOMBRE', type: 'text' },
    { key: 'apellido', label: 'APELLIDO', type: 'text' },
    { key: 'correo', label: 'CORREO ELECTRÓNICO', type: 'email' },
    { key: 'telefono', label: 'TELÉFONO', type: 'tel' },
    { key: 'empresa', label: 'EMPRESA / ORGANIZACIÓN', type: 'text' },
    { key: 'rol', label: 'ROL', type: 'text', disabled: true },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Header title="Editar Perfil" back onBack={() => navigate('/account')} />
      <div style={{ flex: 1, overflowY: 'auto', background: C.bg, padding: '16px', paddingBottom: '24px' }}>
        {/* Avatar section */}
        <div style={{
          background: C.card, borderRadius: '20px', padding: '24px',
          marginBottom: '14px', boxShadow: '0 2px 12px rgba(35,64,89,0.08)',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
        }}>
          <div style={{
            width: '72px', height: '72px', borderRadius: '24px',
            background: `linear-gradient(135deg, ${C.navy}, ${C.blue})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: C.white, fontSize: '22px', fontFamily: "'Space Grotesk',sans-serif",
            fontWeight: '700', marginBottom: '10px',
          }}>
            {form.nombre[0]}{form.apellido[0]}
          </div>
          <div style={{
            background: `${C.blue}15`, border: `1px solid ${C.blue}40`,
            borderRadius: '20px', padding: '6px 14px', cursor: 'pointer',
            color: C.blue, fontSize: '12px', fontFamily: "'DM Sans',sans-serif", fontWeight: '600',
          }}>
            📷 Cambiar foto
          </div>
        </div>

        {/* Form fields */}
        <div style={{
          background: C.card, borderRadius: '20px', padding: '18px',
          marginBottom: '14px', boxShadow: '0 2px 12px rgba(35,64,89,0.08)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <span>👤</span>
            <span style={{ color: C.muted, fontSize: '10px', fontFamily: "'DM Sans',sans-serif", letterSpacing: '1px' }}>
              DATOS PERSONALES
            </span>
          </div>
          {fields.map((field, i) => (
            <div key={field.key} style={{ marginBottom: i < fields.length - 1 ? '14px' : '0' }}>
              <p style={{
                color: C.muted, fontSize: '10px', fontFamily: "'DM Sans',sans-serif",
                letterSpacing: '1px', margin: '0 0 4px',
              }}>
                {field.label}
              </p>
              <input
                type={field.type}
                value={(form as any)[field.key]}
                onChange={(e) => handleChange(field.key, e.target.value)}
                disabled={field.disabled}
                style={{
                  width: '100%', background: field.disabled ? '#E8EEF3' : '#F5F8FB',
                  border: '1px solid #D0DDE8', borderRadius: '12px',
                  padding: '12px 14px', fontFamily: "'Space Grotesk',sans-serif",
                  color: field.disabled ? C.muted : C.text, fontSize: '14px', fontWeight: '500',
                  outline: 'none', boxSizing: 'border-box',
                }}
              />
            </div>
          ))}
        </div>

        {/* Password section */}
        <div style={{
          background: C.card, borderRadius: '20px', padding: '18px',
          marginBottom: '14px', boxShadow: '0 2px 12px rgba(35,64,89,0.08)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <span>🔒</span>
            <span style={{ color: C.muted, fontSize: '10px', fontFamily: "'DM Sans',sans-serif", letterSpacing: '1px' }}>
              CAMBIAR CONTRASEÑA
            </span>
          </div>
          {['CONTRASEÑA ACTUAL', 'NUEVA CONTRASEÑA', 'CONFIRMAR CONTRASEÑA'].map((label, i) => (
            <div key={label} style={{ marginBottom: i < 2 ? '14px' : '0' }}>
              <p style={{
                color: C.muted, fontSize: '10px', fontFamily: "'DM Sans',sans-serif",
                letterSpacing: '1px', margin: '0 0 4px',
              }}>{label}</p>
              <input
                type="password"
                placeholder="••••••••"
                style={{
                  width: '100%', background: '#F5F8FB',
                  border: '1px solid #D0DDE8', borderRadius: '12px',
                  padding: '12px 14px', fontFamily: "'Space Grotesk',sans-serif",
                  color: C.text, fontSize: '14px', fontWeight: '500',
                  outline: 'none', boxSizing: 'border-box',
                }}
              />
            </div>
          ))}
        </div>

        {/* Save button */}
        <div
          onClick={!saving ? handleSave : undefined}
          style={{
            background: `linear-gradient(135deg, ${C.blue}, ${C.navy})`,
            borderRadius: '16px', padding: '16px', textAlign: 'center',
            color: C.white, fontFamily: "'Space Grotesk',sans-serif",
            fontWeight: '700', fontSize: '14px', cursor: saving ? 'default' : 'pointer',
            boxShadow: `0 4px 20px ${C.blue}40`,
            opacity: saving ? 0.7 : 1,
          }}
        >
          {saving ? '⏳ Guardando...' : '💾 Guardar Cambios'}
        </div>

        {/* Cancel */}
        <div
          onClick={() => navigate('/account')}
          style={{
            borderRadius: '16px', padding: '14px', textAlign: 'center',
            color: C.muted, fontFamily: "'DM Sans',sans-serif",
            fontSize: '13px', cursor: 'pointer', marginTop: '8px',
          }}
        >
          Cancelar
        </div>
      </div>
    </div>
  );
}
