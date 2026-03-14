import { useState } from 'react';
import { C } from '../lib/constants';
import { Header } from '../components/ui/Shared';

type Period = 'Día' | 'Semana' | 'Quincenal' | 'Mensual';

// Generate mock data for each period
function generateData(period: Period): { values: number[], labels: string[], dateLabel: string, avgValue: string, minValue: string, maxValue: string } {
  switch (period) {
    case 'Día':
      return {
        values: [60, 80, 55, 90, 70, 65, 85, 75, 70, 80],
        labels: ['0h', '3h', '6h', '9h', '12h', '15h', '18h', '21h', '', ''],
        dateLabel: 'Diario • 9/3/2026',
        avgValue: '7.4', minValue: '7.1', maxValue: '7.7',
      };
    case 'Semana':
      return {
        values: [72, 68, 85, 60, 78, 90, 65],
        labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
        dateLabel: 'Semanal • 3-9 Mar 2026',
        avgValue: '7.3', minValue: '6.9', maxValue: '7.8',
      };
    case 'Quincenal':
      return {
        values: [70, 75, 68, 82, 60, 88, 72, 65, 90, 78, 55, 85, 70, 80],
        labels: ['24F', '25', '26', '27', '28', '1M', '2', '3', '4', '5', '6', '7', '8', '9'],
        dateLabel: 'Quincenal • 24 Feb - 9 Mar 2026',
        avgValue: '7.4', minValue: '6.8', maxValue: '7.9',
      };
    case 'Mensual':
      return {
        values: [65, 72, 80, 68, 75, 90, 55, 82, 70, 88, 60, 78, 85, 72, 68, 90, 55, 80, 75, 65, 82, 70, 88, 60, 78, 85, 72, 68, 80, 75],
        labels: ['1', '', '5', '', '10', '', '15', '', '20', '', '25', '', '30', '', ''],
        dateLabel: 'Mensual • Marzo 2026',
        avgValue: '7.3', minValue: '6.7', maxValue: '8.0',
      };
  }
}

const sensorConfigs = [
  { label: 'pH', color: C.blue, unit: '', safeRange: '7.2 – 7.8' },
  { label: 'Cloro', color: C.green1, unit: 'ppm', safeRange: '1.0 – 3.0 ppm' },
  { label: 'Temperatura', color: C.steel, unit: '°C', safeRange: '26 – 30 °C' },
];

export default function Reports() {
  const [activePeriods, setActivePeriods] = useState<Record<string, Period>>({
    'pH': 'Día',
    'Cloro': 'Día',
    'Temperatura': 'Día',
  });

  const periods: Period[] = ['Día', 'Semana', 'Quincenal', 'Mensual'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Header title="Reportes" subtitle="Descarga tus datos históricos" />
      <div style={{ flex: 1, overflowY: 'auto', background: C.bg, padding: '16px', paddingBottom: '24px' }}>
        {sensorConfigs.map(s => {
          const currentPeriod = activePeriods[s.label];
          const data = generateData(currentPeriod);

          return (
            <div key={s.label} style={{
              background: C.card, borderRadius: '20px', padding: '18px',
              marginBottom: '14px', boxShadow: '0 2px 12px rgba(35,64,89,0.08)',
            }}>
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: s.color }} />
                  <span style={{ color: C.text, fontFamily: "'Space Grotesk',sans-serif", fontWeight: '600', fontSize: '15px' }}>{s.label}</span>
                </div>
                <span style={{
                  color: C.muted, fontSize: '10px', fontFamily: "'DM Sans',sans-serif",
                }}>
                  Rango: {s.safeRange}
                </span>
              </div>

              {/* Period tabs */}
              <div style={{ display: 'flex', gap: '6px', marginBottom: '14px', flexWrap: 'wrap' }}>
                {periods.map(p => {
                  const isActive = currentPeriod === p;
                  return (
                    <div
                      key={p}
                      onClick={() => setActivePeriods(prev => ({ ...prev, [s.label]: p }))}
                      style={{
                        padding: '5px 12px', borderRadius: '20px', fontSize: '11px',
                        fontFamily: "'DM Sans',sans-serif", cursor: 'pointer',
                        background: isActive ? s.color : 'transparent',
                        border: `1px solid ${isActive ? s.color : '#D0DDE8'}`,
                        color: isActive ? C.white : C.muted,
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {p}
                    </div>
                  );
                })}
              </div>

              {/* Stats row */}
              <div style={{
                display: 'flex', gap: '8px', marginBottom: '14px',
              }}>
                {[
                  { label: 'Promedio', value: data.avgValue },
                  { label: 'Mínimo', value: data.minValue },
                  { label: 'Máximo', value: data.maxValue },
                ].map(stat => (
                  <div key={stat.label} style={{
                    flex: 1, background: '#F5F8FB', borderRadius: '10px', padding: '8px',
                    textAlign: 'center',
                  }}>
                    <div style={{ color: C.muted, fontSize: '9px', fontFamily: "'DM Sans',sans-serif", marginBottom: '2px' }}>
                      {stat.label}
                    </div>
                    <div style={{ color: C.text, fontSize: '13px', fontFamily: "'Space Grotesk',sans-serif", fontWeight: '600' }}>
                      {stat.value} {s.unit}
                    </div>
                  </div>
                ))}
              </div>

              {/* Bar chart */}
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: data.values.length > 15 ? '2px' : '4px', height: '60px', marginBottom: '6px' }}>
                {data.values.map((h, i) => (
                  <div key={i} style={{
                    flex: 1, height: `${h}%`,
                    background: `${s.color}CC`, borderRadius: '3px 3px 0 0',
                    minWidth: '2px',
                  }} />
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px' }}>
                {data.labels.filter((_, i) => {
                  // Show subset of labels to prevent overlap
                  const totalLabels = data.labels.length;
                  if (totalLabels <= 7) return true;
                  if (totalLabels <= 14) return i % 2 === 0;
                  return i % 5 === 0;
                }).map((t, idx) => (
                  <span key={idx} style={{ color: C.muted, fontSize: '9px', fontFamily: "'DM Sans',sans-serif" }}>{t}</span>
                ))}
              </div>

              {/* Download button */}
              <div style={{
                background: `linear-gradient(135deg, ${s.color}, ${C.navy})`,
                borderRadius: '12px', padding: '13px',
                display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer',
              }}>
                <span style={{ fontSize: '16px' }}>⬇️</span>
                <div>
                  <div style={{ color: C.white, fontFamily: "'Space Grotesk',sans-serif", fontWeight: '600', fontSize: '13px' }}>
                    Descargar PDF – {s.label}
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: '11px', fontFamily: "'DM Sans',sans-serif" }}>
                    {data.dateLabel}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
