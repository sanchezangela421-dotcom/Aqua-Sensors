import { useState } from 'react';
import { useNavigate } from 'react-router';
import { C } from '../lib/constants';
import { Header } from '../components/ui/Shared';
import { toast } from 'sonner';

const POOL_TYPES = ['Olímpica', 'Semi-olímpica', 'Recreativa', 'Terapéutica', 'Infantil'];

export default function Pool() {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);

  const [measures, setMeasures] = useState({
    nombre: 'Alberca Principal',
    largo: '25.0',
    ancho: '12.5',
    pmin: '1.2',
    pmax: '2.0',
    carr: '6',
    tipo: 'Olímpica',
  });

  const [editValues, setEditValues] = useState({ ...measures });

  const handleEdit = () => {
    setEditValues({ ...measures });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setEditValues({ ...measures });
    setIsEditing(false);
    setShowTypeDropdown(false);
  };

  const handleSave = () => {
    // Validation
    const numFields = ['largo', 'ancho', 'pmin', 'pmax', 'carr'];
    for (const f of numFields) {
      if (isNaN(Number((editValues as any)[f])) || (editValues as any)[f].trim() === '') {
        toast.error(`El campo ${f === 'carr' ? 'Carriles' : f} debe ser un número válido`);
        return;
      }
    }
    if (!editValues.nombre.trim()) {
      toast.error('El nombre es obligatorio');
      return;
    }

    setSaving(true);
    setTimeout(() => {
      setMeasures({ ...editValues });
      setIsEditing(false);
      setSaving(false);
      setShowTypeDropdown(false);
      toast.success('Medidas guardadas correctamente');
    }, 600);
  };

  // Calculate volume
  const largo = parseFloat(measures.largo) || 0;
  const ancho = parseFloat(measures.ancho) || 0;
  const pmin = parseFloat(measures.pmin) || 0;
  const pmax = parseFloat(measures.pmax) || 0;
  const avgDepth = (pmin + pmax) / 2;
  const volume = Math.round(largo * ancho * avgDepth);

  const chemicals = [
    { label: 'Volumen total', value: `${volume} m³` },
    { label: 'Cloro recomendado', value: `${(volume * 0.0015).toFixed(2)} kg/día` },
    { label: 'Ajustador de pH', value: `${Math.round(volume * 0.8)} g/semana` },
    { label: 'Clarificador', value: `${(volume * 0.0032).toFixed(1)} L/semana` },
  ];

  const renderField = (label: string, key: string, half?: boolean) => {
    const val = isEditing ? (editValues as any)[key] : (measures as any)[key];
    return (
      <div style={{ flex: half ? 1 : undefined, width: half ? undefined : '100%' }}>
        <p style={{ color: C.muted, fontSize: '10px', fontFamily: "'DM Sans',sans-serif", letterSpacing: '1px', margin: '0 0 4px' }}>
          {label}
        </p>
        {isEditing ? (
          <input
            value={val}
            onChange={(e) => setEditValues(prev => ({ ...prev, [key]: e.target.value }))}
            style={{
              width: '100%', background: '#F5F8FB', border: `1.5px solid ${C.blue}40`,
              borderRadius: '12px', padding: '12px 14px', fontFamily: "'Space Grotesk',sans-serif",
              color: C.text, fontSize: '14px', fontWeight: '500', outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        ) : (
          <div style={{
            background: '#F5F8FB', border: '1px solid #D0DDE8', borderRadius: '12px',
            padding: '12px 14px', fontFamily: "'Space Grotesk',sans-serif",
            color: C.text, fontSize: '14px', fontWeight: '500',
          }}>
            {val}
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Header title="Mi Alberca" back onBack={() => navigate('/')} />
      <div style={{ flex: 1, overflowY: 'auto', background: C.bg, padding: '16px', paddingBottom: '24px' }}>
        {/* 3D View */}
        <div style={{ background: `linear-gradient(160deg, ${C.navy} 0%, ${C.blue} 100%)`, borderRadius: '20px', padding: '20px', marginBottom: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '10px', fontFamily: "'DM Sans',sans-serif", letterSpacing: '2px', margin: '0 0 14px' }}>VISTA 3D</p>
          <svg viewBox="0 0 200 90" style={{ width: '80%', marginBottom: '10px' }}>
            <polygon points="30,70 170,70 185,30 15,30" fill={`${C.blue}40`} stroke={`${C.blue}80`} strokeWidth="1.5" />
            {[50, 80, 110, 140].map(x => (
              <line key={x} x1={x * 0.9 + 5} y1={70} x2={x * 0.9 + 10} y2={30} stroke="rgba(255,255,255,0.25)" strokeWidth="0.8" />
            ))}
            <path d="M35,50 Q80,44 125,50 Q160,55 180,48" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
          </svg>
          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '11px', fontFamily: "'DM Sans',sans-serif", margin: 0 }}>
            {measures.largo}m × {measures.ancho}m × {measures.pmax}m profundidad • {measures.carr} carriles
          </p>
        </div>

        {/* Measurements Card */}
        <div style={{ background: C.card, borderRadius: '20px', padding: '18px', marginBottom: '14px', boxShadow: '0 2px 12px rgba(35,64,89,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>📐</span>
              <span style={{ color: C.muted, fontSize: '10px', fontFamily: "'DM Sans',sans-serif", letterSpacing: '1px' }}>MEDIDAS DE LA ALBERCA</span>
            </div>
            {!isEditing && (
              <div
                onClick={handleEdit}
                style={{
                  background: `${C.blue}15`, border: `1px solid ${C.blue}40`,
                  borderRadius: '20px', padding: '4px 12px', cursor: 'pointer',
                  color: C.blue, fontSize: '11px', fontFamily: "'DM Sans',sans-serif", fontWeight: '600',
                }}
              >
                ✏️ Editar
              </div>
            )}
          </div>

          {/* Name */}
          <div style={{ marginBottom: '12px' }}>
            <p style={{ color: C.muted, fontSize: '10px', fontFamily: "'DM Sans',sans-serif", letterSpacing: '1px', margin: '0 0 4px' }}>
              NOMBRE / IDENTIFICADOR
            </p>
            {isEditing ? (
              <input
                value={editValues.nombre}
                onChange={(e) => setEditValues(prev => ({ ...prev, nombre: e.target.value }))}
                style={{
                  width: '100%', background: '#F5F8FB', border: `1.5px solid ${C.blue}40`,
                  borderRadius: '12px', padding: '12px 14px', fontFamily: "'Space Grotesk',sans-serif",
                  color: C.text, fontSize: '14px', fontWeight: '500', outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            ) : (
              <div style={{
                background: '#F5F8FB', border: '1px solid #D0DDE8', borderRadius: '12px',
                padding: '12px 14px', fontFamily: "'Space Grotesk',sans-serif",
                color: C.text, fontSize: '14px', fontWeight: '500',
              }}>
                {measures.nombre}
              </div>
            )}
          </div>

          {/* Largo / Ancho */}
          <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
            {renderField('LARGO (M)', 'largo', true)}
            {renderField('ANCHO (M)', 'ancho', true)}
          </div>

          {/* Prof min / max */}
          <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
            {renderField('PROF. MÍN. (M)', 'pmin', true)}
            {renderField('PROF. MÁX. (M)', 'pmax', true)}
          </div>

          {/* Carriles / Tipo */}
          <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
            {renderField('CARRILES', 'carr', true)}
            <div style={{ flex: 1 }}>
              <p style={{ color: C.muted, fontSize: '10px', fontFamily: "'DM Sans',sans-serif", letterSpacing: '1px', margin: '0 0 4px' }}>
                TIPO
              </p>
              {isEditing ? (
                <div style={{ position: 'relative' }}>
                  <div
                    onClick={() => setShowTypeDropdown(!showTypeDropdown)}
                    style={{
                      background: '#F5F8FB', border: `1.5px solid ${C.blue}40`, borderRadius: '12px',
                      padding: '12px 14px', fontFamily: "'Space Grotesk',sans-serif",
                      color: C.text, fontSize: '14px', fontWeight: '500',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    {editValues.tipo}
                    <span style={{ color: C.blue }}>▾</span>
                  </div>
                  {showTypeDropdown && (
                    <div style={{
                      position: 'absolute', top: '100%', left: 0, right: 0,
                      background: C.white, border: '1px solid #D0DDE8', borderRadius: '12px',
                      boxShadow: '0 4px 16px rgba(35,64,89,0.15)', zIndex: 10,
                      overflow: 'hidden', marginTop: '4px',
                    }}>
                      {POOL_TYPES.map(type => (
                        <div
                          key={type}
                          onClick={() => {
                            setEditValues(prev => ({ ...prev, tipo: type }));
                            setShowTypeDropdown(false);
                          }}
                          style={{
                            padding: '10px 14px', cursor: 'pointer',
                            background: editValues.tipo === type ? `${C.blue}12` : 'transparent',
                            color: editValues.tipo === type ? C.blue : C.text,
                            fontSize: '13px', fontFamily: "'Space Grotesk',sans-serif",
                            fontWeight: editValues.tipo === type ? '600' : '400',
                            borderBottom: '1px solid #EEF3F7',
                          }}
                        >
                          {type}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div style={{
                  background: '#F5F8FB', border: '1px solid #D0DDE8', borderRadius: '12px',
                  padding: '12px 14px', fontFamily: "'Space Grotesk',sans-serif",
                  color: C.text, fontSize: '14px', fontWeight: '500',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                  {measures.tipo}<span style={{ color: C.muted }}>▾</span>
                </div>
              )}
            </div>
          </div>

          {/* Action buttons */}
          {isEditing ? (
            <div style={{ display: 'flex', gap: '10px' }}>
              <div
                onClick={handleCancel}
                style={{
                  flex: 1, border: `1.5px solid #D0DDE8`, borderRadius: '14px',
                  padding: '15px', textAlign: 'center', color: C.muted,
                  fontFamily: "'Space Grotesk',sans-serif", fontWeight: '600', fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                Cancelar
              </div>
              <div
                onClick={!saving ? handleSave : undefined}
                style={{
                  flex: 2, background: `linear-gradient(135deg, ${C.green1}, #2D7A3A)`,
                  borderRadius: '14px', padding: '15px', textAlign: 'center',
                  color: C.white, fontFamily: "'Space Grotesk',sans-serif",
                  fontWeight: '700', fontSize: '14px', cursor: saving ? 'default' : 'pointer',
                  boxShadow: `0 4px 16px ${C.green1}40`,
                  opacity: saving ? 0.7 : 1,
                }}
              >
                {saving ? '⏳ Guardando...' : '💾 Guardar Medidas'}
              </div>
            </div>
          ) : (
            <div
              onClick={handleSave}
              style={{
                background: `linear-gradient(135deg, ${C.blue}, ${C.navy})`,
                borderRadius: '14px', padding: '15px', textAlign: 'center',
                color: C.white, fontFamily: "'Space Grotesk',sans-serif",
                fontWeight: '700', fontSize: '14px', cursor: 'pointer',
                boxShadow: `0 4px 16px ${C.blue}40`,
              }}
            >
              💾 Guardar Medidas
            </div>
          )}
        </div>

        {/* Chemical calculations */}
        <div style={{ background: `linear-gradient(135deg, ${C.green1}18, ${C.blue}18)`, border: `1px solid ${C.green1}40`, borderRadius: '20px', padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <span>🧪</span>
            <span style={{ color: C.green1, fontSize: '10px', fontFamily: "'DM Sans',sans-serif", letterSpacing: '1px', fontWeight: '600' }}>CÁLCULO ESTIMADO DE QUÍMICOS</span>
          </div>
          {chemicals.map((r, i, arr) => (
            <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: i < arr.length - 1 ? `1px solid ${C.green1}20` : 'none' }}>
              <span style={{ color: C.text, fontSize: '13px', fontFamily: "'DM Sans',sans-serif" }}>{r.label}</span>
              <span style={{ color: C.navy, fontSize: '13px', fontFamily: "'Space Grotesk',sans-serif", fontWeight: '600' }}>{r.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
