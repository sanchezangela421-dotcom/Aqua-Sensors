import { useState, useEffect, useRef } from "react";

// ─── PALETA OFICIAL AQUA SENSOR'S ────────────────────────────────────────────
const C = {
  navy:   "#234059",
  blue:   "#0B7ABF",
  steel:  "#5D7A8C",
  green1: "#3FA64E",
  green2: "#3BA60A",
  white:  "#FFFFFF",
  bg:     "#F0F4F7",
  card:   "#FFFFFF",
  text:   "#1A2E3D",
  muted:  "#7A9BB0",
};

// ─── SENSOR DATA ──────────────────────────────────────────────────────────────
const BASE_SENSORS = {
  ph:          { value:7.4,  unit:"",    min:6.0, max:9.0, safe:[7.2,7.8], label:"Nivel de pH",    icon:"🧫", color:C.blue   },
  chlorine:    { value:1.5,  unit:"ppm", min:0.0, max:5.0, safe:[1.0,3.0], label:"Nivel de Cloro", icon:"🧪", color:C.green1 },
  temperature: { value:28.0, unit:"°C",  min:20,  max:35,  safe:[26,30],   label:"Temperatura",    icon:"🌡️", color:C.blue   },
  turbidity:   { value:2.1,  unit:"NTU", min:0,   max:5,   safe:[0,4],     label:"Turbidez",       icon:"💧", color:C.steel  },
};

// ─── DEBUG LOG MESSAGES ───────────────────────────────────────────────────────
const BOOT_SEQUENCE = [
  { t:"INFO",  msg:"AquaSensors ESP32 v1.0 iniciando..." },
  { t:"INFO",  msg:"Inicializando sistema de archivos..." },
  { t:"OK",    msg:"SPIFFS montado correctamente" },
  { t:"INFO",  msg:"Cargando configuración NOM-245..." },
  { t:"OK",    msg:"Parámetros cargados: pH[7.2-7.8] Cl[1-3ppm] T[26-30°C]" },
  { t:"INFO",  msg:"Iniciando sensores IoT..." },
  { t:"OK",    msg:"Sensor pH (potenciométrico) → PIN A0 listo" },
  { t:"OK",    msg:"Sensor Cloro (amperométrico) → PIN A1 listo" },
  { t:"OK",    msg:"Sensor Temperatura DS18B20 → GPIO4 listo" },
  { t:"OK",    msg:"Sensor Turbidez (óptico) → PIN A2 listo" },
  { t:"INFO",  msg:"Conectando a WiFi: AquaLab_2.4G..." },
  { t:"OK",    msg:"WiFi conectado · IP: 192.168.1.105" },
  { t:"INFO",  msg:"Sincronizando NTP: pool.ntp.org" },
  { t:"OK",    msg:"Hora sincronizada: 09:41:00 UTC-6" },
  { t:"INFO",  msg:"Iniciando servidor WebSocket :8080" },
  { t:"OK",    msg:"WebSocket listo · Esperando clientes..." },
  { t:"OK",    msg:"Sistema listo · Transmitiendo cada 2s" },
];

function generateReading(sensors) {
  const fluctuate = (v, delta) => parseFloat((v + (Math.random()-0.5)*delta).toFixed(2));
  return {
    ph:          fluctuate(sensors.ph.value, 0.15),
    chlorine:    fluctuate(sensors.chlorine.value, 0.12),
    temperature: fluctuate(sensors.temperature.value, 0.3),
    turbidity:   fluctuate(sensors.turbidity.value, 0.1),
    ts:          new Date().toLocaleTimeString("es-MX", {hour:"2-digit", minute:"2-digit", second:"2-digit"}),
  };
}

// ─── GAUGE ───────────────────────────────────────────────────────────────────
function Gauge({ value, min, max, safeMin, safeMax, unit }) {
  const pct      = Math.min(Math.max((value - min)/(max - min), 0), 1);
  const segments = [
    {from:0,    to:0.25, color:C.green1},
    {from:0.25, to:0.55, color:"#A8D870"},
    {from:0.55, to:0.75, color:"#F59E0B"},
    {from:0.75, to:1.0,  color:"#EF4444"},
  ];
  const cx=80, cy=80, r=60;
  const polar = (p,rad) => { const a=Math.PI-p*Math.PI; return {x:cx+rad*Math.cos(a), y:cy-rad*Math.sin(a)}; };
  const arc   = (p1,p2,rad) => { const s=polar(p1,rad),e=polar(p2,rad); return `M ${s.x} ${s.y} A ${rad} ${rad} 0 0 1 ${e.x} ${e.y}`; };
  const na    = Math.PI - pct*Math.PI;
  return (
    <svg viewBox="0 0 160 95" style={{width:"100%",height:"100%"}}>
      <path d={arc(0,1,r)} fill="none" stroke="#E8EEF3" strokeWidth="14" strokeLinecap="round"/>
      {segments.map((s,i)=>(
        <path key={i} d={arc(s.from,s.to,r)} fill="none" stroke={s.color} strokeWidth="14"
          strokeLinecap={i===0||i===segments.length-1?"round":"butt"}/>
      ))}
      <line x1={cx} y1={cy} x2={cx+50*Math.cos(na)} y2={cy-50*Math.sin(na)} stroke={C.navy} strokeWidth="3" strokeLinecap="round"/>
      <circle cx={cx} cy={cy} r={6} fill={C.navy}/>
      <text x={cx} y={cy+18} textAnchor="middle" fill={C.text}
        style={{fontSize:"18px",fontWeight:"700",fontFamily:"'Space Grotesk',sans-serif"}}>
        {value}{unit}
      </text>
    </svg>
  );
}

// ─── CONNECTION STATUS BADGE ──────────────────────────────────────────────────
function ConnBadge({ status }) {
  const map = {
    disconnected: { color:"#94A3B8", bg:"#F1F5F9", border:"#CBD5E1", dot:"#94A3B8", label:"Sin conexión" },
    scanning:     { color:"#F59E0B", bg:"#FFFBEB", border:"#FCD34D", dot:"#F59E0B", label:"Buscando..." },
    connecting:   { color:C.blue,    bg:"#EFF8FF", border:C.blue,    dot:C.blue,    label:"Conectando..." },
    connected:    { color:C.green1,  bg:"#F0FDF4", border:C.green1,  dot:C.green2,  label:"Prototipo conectado" },
  };
  const s = map[status] || map.disconnected;
  return (
    <div style={{
      display:"inline-flex", alignItems:"center", gap:"6px",
      background:s.bg, border:`1px solid ${s.border}`,
      borderRadius:"20px", padding:"4px 10px",
    }}>
      <div style={{
        width:"7px", height:"7px", borderRadius:"50%", background:s.dot,
        animation: status==="connected"||status==="scanning" ? "pulse 1.5s infinite" : "none",
      }}/>
      <span style={{color:s.color, fontSize:"11px", fontFamily:"'DM Sans',sans-serif", fontWeight:"600"}}>{s.label}</span>
    </div>
  );
}

// ─── DEBUG PANEL ─────────────────────────────────────────────────────────────
function DebugPanel({ logs, connStatus, onClose, onClear }) {
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({behavior:"smooth"}); }, [logs]);

  const tagColor = { INFO:"#60A5FA", OK:"#34D399", WARN:"#FBBF24", ERR:"#F87171", DATA:"#A78BFA", SYS:"#94A3B8" };

  return (
    <div style={{
      position:"absolute", inset:0, zIndex:100,
      background:"rgba(10,20,30,0.97)",
      display:"flex", flexDirection:"column",
      borderRadius:"44px", overflow:"hidden",
    }}>
      {/* Debug header */}
      <div style={{
        background:"#0D1B2A", borderBottom:"1px solid #1E3448",
        padding:"14px 16px 12px", flexShrink:0,
      }}>
        <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"8px"}}>
          <div style={{display:"flex", alignItems:"center", gap:"8px"}}>
            <span style={{fontSize:"16px"}}>🖥️</span>
            <span style={{color:"#E2E8F0", fontFamily:"'Space Grotesk',sans-serif", fontWeight:"700", fontSize:"14px"}}>
              Monitor Serial
            </span>
            <span style={{color:"#475569", fontSize:"11px", fontFamily:"monospace"}}>9600 baud</span>
          </div>
          <div style={{display:"flex", gap:"8px", alignItems:"center"}}>
            <div onClick={onClear} style={{
              background:"#1E3448", border:"1px solid #2D4A62",
              borderRadius:"8px", padding:"4px 10px", cursor:"pointer",
              color:"#64748B", fontSize:"10px", fontFamily:"'DM Sans',sans-serif",
            }}>🗑 Limpiar</div>
            <div onClick={onClose} style={{
              background:"#1E3448", border:"1px solid #2D4A62",
              borderRadius:"8px", padding:"4px 10px", cursor:"pointer",
              color:"#E2E8F0", fontSize:"10px", fontFamily:"'DM Sans',sans-serif",
            }}>✕ Cerrar</div>
          </div>
        </div>
        <ConnBadge status={connStatus}/>
      </div>

      {/* Terminal output */}
      <div style={{
        flex:1, overflowY:"auto", padding:"12px 14px",
        fontFamily:"'Courier New', monospace", fontSize:"11px",
        lineHeight:"1.7",
      }}>
        {logs.length === 0 && (
          <div style={{color:"#334155", textAlign:"center", marginTop:"40px", fontFamily:"'DM Sans',sans-serif"}}>
            Sin actividad · Conecta el prototipo para ver datos
          </div>
        )}
        {logs.map((log, i) => (
          <div key={i} style={{display:"flex", gap:"8px", marginBottom:"2px", alignItems:"flex-start"}}>
            <span style={{color:"#334155", flexShrink:0, fontSize:"10px"}}>{log.time}</span>
            <span style={{
              color: tagColor[log.tag] || "#94A3B8",
              flexShrink:0, fontSize:"10px", fontWeight:"700",
              minWidth:"36px",
            }}>[{log.tag}]</span>
            <span style={{color: log.tag==="DATA" ? "#C4B5FD" : log.tag==="ERR" ? "#FCA5A5" : "#94A3B8", wordBreak:"break-all"}}>
              {log.msg}
            </span>
          </div>
        ))}
        <div ref={endRef}/>
      </div>

      {/* Input row (decorative) */}
      <div style={{
        background:"#0D1B2A", borderTop:"1px solid #1E3448",
        padding:"10px 14px", display:"flex", gap:"8px", alignItems:"center", flexShrink:0,
      }}>
        <span style={{color:"#3FA64E", fontFamily:"monospace", fontSize:"12px"}}>{">"}</span>
        <div style={{
          flex:1, background:"#1E3448", borderRadius:"8px", padding:"8px 12px",
          color:"#475569", fontFamily:"monospace", fontSize:"11px",
        }}>Introduce un comando...</div>
        <div style={{
          background:C.blue, borderRadius:"8px", padding:"8px 12px",
          color:C.white, fontSize:"11px", fontFamily:"'DM Sans',sans-serif", cursor:"pointer",
        }}>Enviar</div>
      </div>
    </div>
  );
}

// ─── CONNECT MODAL ────────────────────────────────────────────────────────────
function ConnectModal({ status, onConnect, onDisconnect, onClose }) {
  const isConnected = status === "connected";

  return (
    <div style={{
      position:"absolute", inset:0, zIndex:90,
      background:"rgba(10,20,30,0.85)",
      display:"flex", alignItems:"flex-end",
      borderRadius:"44px", overflow:"hidden",
    }}>
      <div style={{
        width:"100%", background:C.card,
        borderRadius:"28px 28px 0 0",
        padding:"24px 20px 36px",
      }}>
        {/* Handle */}
        <div style={{width:"40px", height:"4px", background:"#E0EAF1", borderRadius:"2px", margin:"0 auto 20px"}}/>

        <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"20px"}}>
          <h3 style={{color:C.text, fontFamily:"'Space Grotesk',sans-serif", fontWeight:"700", fontSize:"18px", margin:0}}>
            Conectar Prototipo
          </h3>
          <div onClick={onClose} style={{color:C.muted, cursor:"pointer", fontSize:"18px"}}>✕</div>
        </div>

        {/* Protocol options */}
        <div style={{display:"flex", gap:"10px", marginBottom:"20px"}}>
          {[
            {icon:"📡", label:"WiFi", sub:"192.168.1.105", active:true},
            {icon:"🔵", label:"BLE",  sub:"AquaSensor_01", active:false},
          ].map(p => (
            <div key={p.label} style={{
              flex:1, background: p.active ? `${C.blue}12` : C.bg,
              border:`1.5px solid ${p.active ? C.blue : "#D0DDE8"}`,
              borderRadius:"16px", padding:"14px", textAlign:"center", cursor:"pointer",
            }}>
              <div style={{fontSize:"22px", marginBottom:"4px"}}>{p.icon}</div>
              <div style={{color: p.active ? C.blue : C.muted, fontFamily:"'Space Grotesk',sans-serif", fontWeight:"600", fontSize:"13px"}}>{p.label}</div>
              <div style={{color:C.muted, fontSize:"10px", fontFamily:"'DM Sans',sans-serif", marginTop:"2px"}}>{p.sub}</div>
            </div>
          ))}
        </div>

        {/* Device info */}
        <div style={{
          background:C.bg, borderRadius:"16px", padding:"14px 16px",
          marginBottom:"20px", display:"flex", gap:"12px", alignItems:"center",
        }}>
          <div style={{
            width:"42px", height:"42px", borderRadius:"12px",
            background:`linear-gradient(135deg, ${C.navy}, ${C.blue})`,
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:"20px",
          }}>🔌</div>
          <div style={{flex:1}}>
            <div style={{color:C.text, fontFamily:"'Space Grotesk',sans-serif", fontWeight:"600", fontSize:"13px"}}>
              ESP32 AquaSensor v1.0
            </div>
            <div style={{color:C.muted, fontSize:"11px", fontFamily:"'DM Sans',sans-serif", marginTop:"2px"}}>
              4 sensores · Firmware 1.0.3
            </div>
          </div>
          <ConnBadge status={status}/>
        </div>

        {/* Action button */}
        {!isConnected ? (
          <div onClick={onConnect} style={{
            background:`linear-gradient(135deg, ${C.blue}, ${C.navy})`,
            borderRadius:"16px", padding:"16px",
            textAlign:"center", color:C.white,
            fontFamily:"'Space Grotesk',sans-serif", fontWeight:"700", fontSize:"15px",
            cursor:"pointer", boxShadow:`0 4px 20px ${C.blue}40`,
          }}>
            {status==="scanning"  && "🔍 Buscando dispositivos..."}
            {status==="connecting"&& "⏳ Estableciendo conexión..."}
            {status==="disconnected" && "📡 Conectar al prototipo"}
          </div>
        ) : (
          <div style={{display:"flex", gap:"10px"}}>
            <div onClick={onDisconnect} style={{
              flex:1, border:`1.5px solid #EF4444`,
              borderRadius:"16px", padding:"14px",
              textAlign:"center", color:"#EF4444",
              fontFamily:"'Space Grotesk',sans-serif", fontWeight:"600", fontSize:"14px",
              cursor:"pointer",
            }}>🔌 Desconectar</div>
            <div onClick={onClose} style={{
              flex:2, background:`linear-gradient(135deg, ${C.green1}, #2D7A3A)`,
              borderRadius:"16px", padding:"14px",
              textAlign:"center", color:C.white,
              fontFamily:"'Space Grotesk',sans-serif", fontWeight:"700", fontSize:"14px",
              cursor:"pointer",
            }}>✅ Ver datos en vivo</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── BOTTOM NAV ──────────────────────────────────────────────────────────────
const navItems = [
  {id:"dashboard", icon:"🏠", label:"Inicio"},
  {id:"reportes",  icon:"📋", label:"Reportes"},
  {id:"cuenta",    icon:"👤", label:"Cuenta"},
  {id:"alberca",   icon:"🏊", label:"Alberca"},
];

function BottomNav({ screen, setScreen, connStatus, onDebug }) {
  return (
    <div style={{flexShrink:0}}>
      {/* Debug / Connect bar */}
      <div style={{
        background:"#0D1B2A", padding:"8px 14px",
        display:"flex", justifyContent:"space-between", alignItems:"center",
        borderTop:"1px solid #1E3448",
      }}>
        <ConnBadge status={connStatus}/>
        <div onClick={onDebug} style={{
          display:"flex", alignItems:"center", gap:"6px",
          background:"#1E3448", border:"1px solid #2D4A62",
          borderRadius:"10px", padding:"6px 12px", cursor:"pointer",
        }}>
          <span style={{fontSize:"12px"}}>🖥️</span>
          <span style={{color:"#94A3B8", fontSize:"11px", fontFamily:"'DM Sans',sans-serif"}}>Debug</span>
        </div>
      </div>
      {/* Nav tabs */}
      <div style={{
        display:"flex", background:C.white,
        borderTop:`1px solid #E0EAF1`, padding:"6px 0 18px",
      }}>
        {navItems.map(item => (
          <div key={item.id} onClick={() => setScreen(item.id)} style={{
            flex:1, display:"flex", flexDirection:"column", alignItems:"center",
            gap:"2px", cursor:"pointer", padding:"6px 0",
          }}>
            <span style={{fontSize:"20px", filter:screen===item.id?`drop-shadow(0 0 3px ${C.blue})`:"none"}}>
              {item.icon}
            </span>
            <span style={{
              fontSize:"10px", fontFamily:"'DM Sans',sans-serif",
              color:screen===item.id?C.blue:C.muted,
              fontWeight:screen===item.id?"600":"400",
            }}>{item.label}</span>
            {screen===item.id && <div style={{width:"20px",height:"2px",background:C.blue,borderRadius:"1px"}}/>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── HEADER ──────────────────────────────────────────────────────────────────
function Header({ title, subtitle, back, onBack, connStatus, onConnectClick }) {
  return (
    <div style={{
      background:`linear-gradient(135deg, ${C.navy} 0%, ${C.blue} 100%)`,
      padding: back ? "16px 20px 20px" : "44px 20px 20px",
      flexShrink:0,
    }}>
      {back && (
        <div onClick={onBack} style={{color:"rgba(255,255,255,0.7)",fontSize:"13px",fontFamily:"'DM Sans',sans-serif",marginBottom:"8px",cursor:"pointer"}}>
          ← Volver
        </div>
      )}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
        <div>
          <h1 style={{color:C.white,fontSize:"22px",fontWeight:"700",margin:0,fontFamily:"'Space Grotesk',sans-serif"}}>{title}</h1>
          {subtitle && <p style={{color:"rgba(255,255,255,0.65)",fontSize:"12px",margin:"4px 0 0",fontFamily:"'DM Sans',sans-serif"}}>{subtitle}</p>}
        </div>
        <div style={{display:"flex",gap:"8px",alignItems:"center"}}>
          {onConnectClick && (
            <div onClick={onConnectClick} style={{
              background: connStatus==="connected" ? "rgba(63,166,78,0.25)" : "rgba(255,255,255,0.15)",
              border:`1px solid ${connStatus==="connected" ? "rgba(63,166,78,0.5)" : "rgba(255,255,255,0.25)"}`,
              borderRadius:"10px", padding:"6px 10px", cursor:"pointer",
              display:"flex", alignItems:"center", gap:"5px",
            }}>
              <span style={{fontSize:"14px"}}>{connStatus==="connected" ? "🟢" : "📡"}</span>
              <span style={{color:C.white,fontSize:"10px",fontFamily:"'DM Sans',sans-serif"}}>
                {connStatus==="connected" ? "En vivo" : "Conectar"}
              </span>
            </div>
          )}
          <div style={{
            width:"36px",height:"36px",borderRadius:"10px",
            background:"rgba(255,255,255,0.15)",display:"flex",alignItems:"center",justifyContent:"center",
            fontSize:"18px",cursor:"pointer",
          }}>☰</div>
        </div>
      </div>
    </div>
  );
}

// ─── LOGIN ────────────────────────────────────────────────────────────────────
function Login({ onLogin }) {
  return (
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>
      <div style={{background:`linear-gradient(135deg, ${C.navy} 0%, ${C.blue} 100%)`,padding:"60px 24px 40px",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:"12px",marginBottom:"8px"}}>
          <div style={{width:"44px",height:"44px",borderRadius:"14px",background:"rgba(255,255,255,0.2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"22px"}}>💧</div>
          <div>
            <div style={{color:C.white,fontFamily:"'Space Grotesk',sans-serif",fontWeight:"700",fontSize:"22px"}}>AquaSensors</div>
            <div style={{color:"rgba(255,255,255,0.6)",fontSize:"11px",fontFamily:"'DM Sans',sans-serif",letterSpacing:"1px"}}>CONTROL WATER QUALITY</div>
          </div>
        </div>
      </div>
      <div style={{flex:1,background:C.bg,borderRadius:"28px 28px 0 0",marginTop:"-20px",padding:"32px 24px"}}>
        <p style={{color:C.muted,fontSize:"11px",fontFamily:"'DM Sans',sans-serif",letterSpacing:"1px",marginBottom:"6px"}}>CORREO ELECTRÓNICO</p>
        <div style={{background:C.white,border:`1px solid #D0DDE8`,borderRadius:"14px",padding:"14px 16px",fontFamily:"'DM Sans',sans-serif",color:C.text,fontSize:"14px",marginBottom:"16px"}}>usuario@correo.com</div>
        <p style={{color:C.muted,fontSize:"11px",fontFamily:"'DM Sans',sans-serif",letterSpacing:"1px",marginBottom:"6px"}}>CONTRASEÑA</p>
        <div style={{background:C.white,border:`1px solid #D0DDE8`,borderRadius:"14px",padding:"14px 16px",fontFamily:"'DM Sans',sans-serif",color:C.text,fontSize:"14px",marginBottom:"28px",display:"flex",justifyContent:"space-between"}}>
          <span>••••••••</span><span style={{color:C.muted}}>👁</span>
        </div>
        <div onClick={onLogin} style={{background:`linear-gradient(135deg, ${C.blue}, ${C.navy})`,borderRadius:"14px",padding:"16px",textAlign:"center",color:C.white,fontFamily:"'Space Grotesk',sans-serif",fontWeight:"700",fontSize:"15px",cursor:"pointer",marginBottom:"12px",boxShadow:`0 4px 20px ${C.blue}50`}}>Iniciar Sesión</div>
        <div style={{border:`1.5px solid ${C.blue}`,borderRadius:"14px",padding:"14px",textAlign:"center",color:C.blue,fontFamily:"'DM Sans',sans-serif",fontSize:"14px",cursor:"pointer",marginBottom:"20px"}}>Entrar en modo demo</div>
        <p style={{textAlign:"center",color:C.blue,fontSize:"13px",fontFamily:"'DM Sans',sans-serif"}}>¿Olvidaste tu contraseña?</p>
      </div>
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard({ sensors, connStatus, onConnectClick }) {
  return (
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>
      <Header title="¡Hola, Emmanuel!" subtitle="Estado en tiempo real" connStatus={connStatus} onConnectClick={onConnectClick}/>
      <div style={{flex:1,overflowY:"auto",background:C.bg,padding:"16px"}}>

        {/* Live indicator */}
        {connStatus==="connected" && (
          <div style={{
            background:"#F0FDF4", border:`1px solid ${C.green1}40`,
            borderRadius:"12px", padding:"8px 14px", marginBottom:"14px",
            display:"flex", alignItems:"center", gap:"8px",
          }}>
            <div style={{width:"7px",height:"7px",borderRadius:"50%",background:C.green2,animation:"pulse 1.5s infinite"}}/>
            <span style={{color:C.green1,fontSize:"12px",fontFamily:"'DM Sans',sans-serif",fontWeight:"600"}}>
              Recibiendo datos del prototipo en tiempo real
            </span>
          </div>
        )}

        {[
          {key:"ph",          barColor:C.blue,   unit:""},
          {key:"chlorine",    barColor:C.green1, unit:"ppm"},
          {key:"temperature", barColor:C.blue,   unit:"°C"},
        ].map(s => {
          const data = sensors[s.key];
          const isOk = data.value >= data.safe[0] && data.value <= data.safe[1];
          return (
            <div key={s.key} style={{background:C.card,borderRadius:"20px",padding:"18px",marginBottom:"14px",boxShadow:"0 2px 12px rgba(35,64,89,0.08)"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"8px"}}>
                <div style={{display:"flex",alignItems:"center",gap:"8px"}}>
                  <span style={{fontSize:"16px"}}>{data.icon}</span>
                  <span style={{color:C.text,fontFamily:"'Space Grotesk',sans-serif",fontWeight:"600",fontSize:"14px"}}>{data.label}</span>
                </div>
                <span style={{background:isOk?`${C.green1}18`:"#FEF3C7",border:`1px solid ${isOk?C.green1:"#F59E0B"}`,borderRadius:"20px",padding:"3px 10px",color:isOk?C.green1:"#D97706",fontSize:"11px",fontFamily:"'DM Sans',sans-serif",fontWeight:"600"}}>
                  {isOk?"Óptimo":"Alerta"}
                </span>
              </div>
              <div style={{height:"90px"}}>
                <Gauge value={data.value} min={data.min} max={data.max} safeMin={data.safe[0]} safeMax={data.safe[1]} unit={s.unit}/>
              </div>
              <p style={{textAlign:"center",color:C.muted,fontSize:"11px",fontFamily:"'DM Sans',sans-serif",margin:"4px 0 12px"}}>
                Rango: {data.safe[0]} – {data.safe[1]} {s.unit}
              </p>
              <p style={{color:C.muted,fontSize:"11px",fontFamily:"'DM Sans',sans-serif",margin:"0 0 6px"}}>📈 Variación hoy</p>
              <div style={{display:"flex",alignItems:"flex-end",gap:"5px",height:"40px"}}>
                {[65,55,70,60,80,72,75,68,85,78].map((h,i)=>(
                  <div key={i} style={{flex:1,height:`${h}%`,background:`${s.barColor}CC`,borderRadius:"4px 4px 0 0"}}/>
                ))}
              </div>
              <div style={{display:"flex",justifyContent:"space-between",marginTop:"3px"}}>
                {["21h","3h","9h","15h","20h"].map(t=>(
                  <span key={t} style={{color:C.muted,fontSize:"9px",fontFamily:"'DM Sans',sans-serif"}}>{t}</span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── REPORTES ─────────────────────────────────────────────────────────────────
function Reportes() {
  return (
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>
      <Header title="Reportes" subtitle="Descarga tus datos históricos"/>
      <div style={{flex:1,overflowY:"auto",background:C.bg,padding:"16px"}}>
        {[
          {label:"pH",          color:C.blue},
          {label:"Cloro",       color:C.green1},
          {label:"Temperatura", color:C.steel},
        ].map(s=>(
          <div key={s.label} style={{background:C.card,borderRadius:"20px",padding:"18px",marginBottom:"14px",boxShadow:"0 2px 12px rgba(35,64,89,0.08)"}}>
            <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"14px"}}>
              <div style={{width:"10px",height:"10px",borderRadius:"50%",background:s.color}}/>
              <span style={{color:C.text,fontFamily:"'Space Grotesk',sans-serif",fontWeight:"600",fontSize:"15px"}}>{s.label}</span>
            </div>
            <div style={{display:"flex",gap:"8px",marginBottom:"14px"}}>
              {["Día","Semana","Quincenal","Mensual"].map((p,i)=>(
                <div key={p} style={{padding:"5px 12px",borderRadius:"20px",fontSize:"11px",fontFamily:"'DM Sans',sans-serif",cursor:"pointer",background:i===0?s.color:"transparent",border:`1px solid ${i===0?s.color:"#D0DDE8"}`,color:i===0?C.white:C.muted}}>{p}</div>
              ))}
            </div>
            <div style={{display:"flex",alignItems:"flex-end",gap:"5px",height:"60px",marginBottom:"6px"}}>
              {[60,80,55,90,70,65,85,75,70,80].map((h,i)=>(
                <div key={i} style={{flex:1,height:`${h}%`,background:`${s.color}CC`,borderRadius:"4px 4px 0 0"}}/>
              ))}
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:"14px"}}>
              {["21h","3h","9h","15h","20h"].map(t=>(
                <span key={t} style={{color:C.muted,fontSize:"9px",fontFamily:"'DM Sans',sans-serif"}}>{t}</span>
              ))}
            </div>
            <div style={{background:`linear-gradient(135deg, ${s.color}, ${C.navy})`,borderRadius:"12px",padding:"13px",display:"flex",alignItems:"center",gap:"10px",cursor:"pointer"}}>
              <span style={{fontSize:"16px"}}>⬇️</span>
              <div>
                <div style={{color:C.white,fontFamily:"'Space Grotesk',sans-serif",fontWeight:"600",fontSize:"13px"}}>Descargar PDF – {s.label}</div>
                <div style={{color:"rgba(255,255,255,0.65)",fontSize:"11px",fontFamily:"'DM Sans',sans-serif"}}>Diario • 6/3/2026</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── CUENTA ───────────────────────────────────────────────────────────────────
function Cuenta() {
  return (
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>
      <div style={{background:`linear-gradient(135deg, ${C.navy} 0%, ${C.blue} 100%)`,padding:"50px 24px 40px",flexShrink:0,display:"flex",flexDirection:"column",alignItems:"center"}}>
        <div style={{width:"72px",height:"72px",borderRadius:"24px",background:"rgba(255,255,255,0.2)",border:"2px solid rgba(255,255,255,0.35)",display:"flex",alignItems:"center",justifyContent:"center",color:C.white,fontSize:"22px",fontFamily:"'Space Grotesk',sans-serif",fontWeight:"700",marginBottom:"12px"}}>EG</div>
        <div style={{color:C.white,fontFamily:"'Space Grotesk',sans-serif",fontWeight:"700",fontSize:"18px"}}>Emmanuel García</div>
        <div style={{color:"rgba(255,255,255,0.6)",fontSize:"12px",fontFamily:"'DM Sans',sans-serif",marginTop:"4px"}}>Administrador</div>
      </div>
      <div style={{flex:1,overflowY:"auto",background:C.bg,padding:"16px"}}>
        {[
          {title:"DATOS PERSONALES",rows:[{label:"Nombre",value:"Emmanuel García"},{label:"Correo",value:"emmanuel@email.com"},{label:"Teléfono",value:"+52 81 1234 5678"},{label:"Rol",value:"Administrador"}]},
          {title:"INFORMACIÓN DE LA CUENTA",rows:[{label:"Miembro desde",value:"Enero 2025"},{label:"Última sesión",value:"Hoy"},{label:"Plan",value:"Pro ✓",highlight:true}]},
        ].map(section=>(
          <div key={section.title} style={{background:C.card,borderRadius:"20px",padding:"18px",marginBottom:"14px",boxShadow:"0 2px 12px rgba(35,64,89,0.08)"}}>
            <p style={{color:C.muted,fontSize:"10px",fontFamily:"'DM Sans',sans-serif",letterSpacing:"1px",margin:"0 0 12px"}}>{section.title}</p>
            {section.rows.map((row,i)=>(
              <div key={row.label} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:i<section.rows.length-1?"1px solid #EEF3F7":"none"}}>
                <span style={{color:C.muted,fontSize:"13px",fontFamily:"'DM Sans',sans-serif"}}>{row.label}</span>
                <span style={{color:row.highlight?C.blue:C.text,fontSize:"13px",fontFamily:"'Space Grotesk',sans-serif",fontWeight:row.highlight?"600":"500"}}>{row.value}</span>
              </div>
            ))}
          </div>
        ))}
        <div style={{background:`linear-gradient(135deg, ${C.blue}, ${C.navy})`,borderRadius:"16px",padding:"16px",textAlign:"center",color:C.white,fontFamily:"'Space Grotesk',sans-serif",fontWeight:"700",fontSize:"14px",cursor:"pointer",boxShadow:`0 4px 20px ${C.blue}40`}}>✏️ Editar Perfil</div>
      </div>
    </div>
  );
}

// ─── ALBERCA ──────────────────────────────────────────────────────────────────
function Alberca() {
  return (
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>
      <Header title="Mi Alberca" back/>
      <div style={{flex:1,overflowY:"auto",background:C.bg,padding:"16px"}}>
        <div style={{background:`linear-gradient(160deg, ${C.navy} 0%, ${C.blue} 100%)`,borderRadius:"20px",padding:"20px",marginBottom:"16px",display:"flex",flexDirection:"column",alignItems:"center"}}>
          <p style={{color:"rgba(255,255,255,0.5)",fontSize:"10px",fontFamily:"'DM Sans',sans-serif",letterSpacing:"2px",margin:"0 0 14px"}}>VISTA 3D</p>
          <svg viewBox="0 0 200 90" style={{width:"80%",marginBottom:"10px"}}>
            <polygon points="30,70 170,70 185,30 15,30" fill={`${C.blue}40`} stroke={`${C.blue}80`} strokeWidth="1.5"/>
            {[50,80,110,140].map(x=>(
              <line key={x} x1={x*0.9+5} y1={70} x2={x*0.9+10} y2={30} stroke="rgba(255,255,255,0.25)" strokeWidth="0.8"/>
            ))}
            <path d="M35,50 Q80,44 125,50 Q160,55 180,48" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"/>
          </svg>
          <p style={{color:"rgba(255,255,255,0.55)",fontSize:"11px",fontFamily:"'DM Sans',sans-serif",margin:0}}>25.0m × 12.5m × 2.0m profundidad • 6 carriles</p>
        </div>
        <div style={{background:C.card,borderRadius:"20px",padding:"18px",marginBottom:"14px",boxShadow:"0 2px 12px rgba(35,64,89,0.08)"}}>
          <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"16px"}}>
            <span>📐</span>
            <span style={{color:C.muted,fontSize:"10px",fontFamily:"'DM Sans',sans-serif",letterSpacing:"1px"}}>MEDIDAS DE LA ALBERCA</span>
          </div>
          {[
            {label:"NOMBRE / IDENTIFICADOR",cols:[{id:"nombre",value:"Alberca Principal",full:true}]},
            {label:null,cols:[{id:"largo",label:"LARGO (M)",value:"25.0"},{id:"ancho",label:"ANCHO (M)",value:"12.5"}]},
            {label:null,cols:[{id:"pmin",label:"PROF. MÍN. (M)",value:"1.2"},{id:"pmax",label:"PROF. MÁX. (M)",value:"2.0"}]},
            {label:null,cols:[{id:"carr",label:"CARRILES",value:"6"},{id:"tipo",label:"TIPO",value:"Olímpica",dropdown:true}]},
          ].map((row,ri)=>(
            <div key={ri}>
              {row.label && <p style={{color:C.muted,fontSize:"10px",fontFamily:"'DM Sans',sans-serif",letterSpacing:"1px",margin:"0 0 6px"}}>{row.label}</p>}
              <div style={{display:"flex",gap:"10px",marginBottom:"12px"}}>
                {row.cols.map(col=>(
                  <div key={col.id} style={{flex:1}}>
                    {col.label && <p style={{color:C.muted,fontSize:"10px",fontFamily:"'DM Sans',sans-serif",letterSpacing:"1px",margin:"0 0 4px"}}>{col.label}</p>}
                    <div style={{background:"#F5F8FB",border:"1px solid #D0DDE8",borderRadius:"12px",padding:"12px 14px",fontFamily:"'Space Grotesk',sans-serif",color:C.text,fontSize:"14px",fontWeight:"500",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      {col.value}{col.dropdown && <span style={{color:C.muted}}>▾</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div style={{background:`linear-gradient(135deg, ${C.blue}, ${C.navy})`,borderRadius:"14px",padding:"15px",textAlign:"center",color:C.white,fontFamily:"'Space Grotesk',sans-serif",fontWeight:"700",fontSize:"14px",cursor:"pointer",boxShadow:`0 4px 16px ${C.blue}40`}}>💾 Guardar Medidas</div>
        </div>
        <div style={{background:`linear-gradient(135deg, ${C.green1}18, ${C.blue}18)`,border:`1px solid ${C.green1}40`,borderRadius:"20px",padding:"18px"}}>
          <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"14px"}}>
            <span>🧪</span>
            <span style={{color:C.green1,fontSize:"10px",fontFamily:"'DM Sans',sans-serif",letterSpacing:"1px",fontWeight:"600"}}>CÁLCULO ESTIMADO DE QUÍMICOS</span>
          </div>
          {[
            {label:"Volumen total",value:"500 m³"},
            {label:"Cloro recomendado",value:"0.75 kg/día"},
            {label:"Ajustador de pH",value:"400 g/semana"},
            {label:"Clarificador",value:"1.6 L/semana"},
          ].map((r,i,arr)=>(
            <div key={r.label} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:i<arr.length-1?`1px solid ${C.green1}20`:"none"}}>
              <span style={{color:C.text,fontSize:"13px",fontFamily:"'DM Sans',sans-serif"}}>{r.label}</span>
              <span style={{color:C.navy,fontSize:"13px",fontFamily:"'Space Grotesk',sans-serif",fontWeight:"600"}}>{r.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const [loggedIn, setLoggedIn]       = useState(false);
  const [screen, setScreen]           = useState("dashboard");
  const [connStatus, setConnStatus]   = useState("disconnected");
  const [showConnect, setShowConnect] = useState(false);
  const [showDebug, setShowDebug]     = useState(false);
  const [debugLogs, setDebugLogs]     = useState([]);
  const [sensors, setSensors]         = useState(BASE_SENSORS);
  const connRef = useRef(connStatus);
  connRef.current = connStatus;

  const addLog = (tag, msg) => {
    const time = new Date().toLocaleTimeString("es-MX",{hour:"2-digit",minute:"2-digit",second:"2-digit"});
    setDebugLogs(prev => [...prev.slice(-120), {tag, msg, time}]);
  };

  const handleConnect = () => {
    setConnStatus("scanning");
    addLog("SYS", "Iniciando escaneo de dispositivos...");
    setTimeout(() => {
      addLog("INFO", "Buscando AquaSensor en red WiFi...");
      setConnStatus("connecting");
      // Boot sequence
      BOOT_SEQUENCE.forEach((entry, i) => {
        setTimeout(() => addLog(entry.t, entry.msg), 300 * i);
      });
      setTimeout(() => {
        setConnStatus("connected");
        addLog("OK", "¡Conexión establecida con ESP32 AquaSensor v1.0!");
      }, 300 * BOOT_SEQUENCE.length + 200);
    }, 1200);
  };

  const handleDisconnect = () => {
    setConnStatus("disconnected");
    addLog("SYS", "Conexión cerrada por el usuario.");
    addLog("INFO", "WebSocket desconectado.");
    setShowConnect(false);
  };

  // Live data stream when connected
  useEffect(() => {
    if (connStatus !== "connected") return;
    const interval = setInterval(() => {
      const r = generateReading(sensors);
      setSensors(prev => ({
        ...prev,
        ph:          {...prev.ph,          value: r.ph},
        chlorine:    {...prev.chlorine,    value: r.chlorine},
        temperature: {...prev.temperature, value: r.temperature},
        turbidity:   {...prev.turbidity,   value: r.turbidity},
      }));
      addLog("DATA", `pH:${r.ph} | Cl:${r.chlorine}ppm | T:${r.temperature}°C | Turb:${r.turbidity}NTU`);
      // Random system messages
      if (Math.random() < 0.15) addLog("INFO", "Verificando calibración del sensor de pH...");
      if (Math.random() < 0.1)  addLog("OK",   "Heartbeat ESP32 · RAM libre: 142KB");
    }, 2000);
    return () => clearInterval(interval);
  }, [connStatus]);

  const renderScreen = () => {
    switch(screen) {
      case "dashboard": return <Dashboard sensors={sensors} connStatus={connStatus} onConnectClick={() => setShowConnect(true)}/>;
      case "reportes":  return <Reportes/>;
      case "cuenta":    return <Cuenta/>;
      case "alberca":   return <Alberca/>;
      default:          return <Dashboard sensors={sensors} connStatus={connStatus} onConnectClick={() => setShowConnect(true)}/>;
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=DM+Sans:wght@400;500;600&display=swap');
        * { box-sizing:border-box; -webkit-font-smoothing:antialiased; }
        ::-webkit-scrollbar { display:none; }
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(0.85)} }
      `}</style>
      <div style={{minHeight:"100vh",background:`linear-gradient(160deg, ${C.navy} 0%, #1a3a52 100%)`,display:"flex",justifyContent:"center",alignItems:"center",padding:"20px"}}>
        <div style={{
          width:"375px", height:"780px",
          background:C.bg, borderRadius:"44px",
          border:`2px solid ${C.steel}40`,
          boxShadow:`0 0 0 1px rgba(0,0,0,0.3), 0 40px 80px rgba(0,0,0,0.5), 0 0 40px ${C.blue}20`,
          display:"flex", flexDirection:"column",
          overflow:"hidden", position:"relative",
        }}>
          {/* Status bar */}
          <div style={{
            padding:"12px 24px 0", display:"flex", justifyContent:"space-between",
            background: loggedIn?"transparent":`linear-gradient(135deg, ${C.navy} 0%, ${C.blue} 100%)`,
            flexShrink:0, position:"relative", zIndex:10,
          }}>
            <span style={{color:C.white,fontSize:"13px",fontWeight:"600",fontFamily:"'Space Grotesk',sans-serif"}}>9:41</span>
            <div style={{width:"90px",height:"22px",background:"rgba(0,0,0,0.5)",borderRadius:"11px"}}/>
            <span style={{color:C.white,fontSize:"12px"}}>5G 🔋</span>
          </div>

          {!loggedIn ? (
            <Login onLogin={() => setLoggedIn(true)}/>
          ) : (
            <>
              <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>
                {renderScreen()}
              </div>
              <BottomNav
                screen={screen}
                setScreen={setScreen}
                connStatus={connStatus}
                onDebug={() => setShowDebug(true)}
              />
            </>
          )}

          {/* Overlays */}
          {showConnect && (
            <ConnectModal
              status={connStatus}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
              onClose={() => setShowConnect(false)}
            />
          )}
          {showDebug && (
            <DebugPanel
              logs={debugLogs}
              connStatus={connStatus}
              onClose={() => setShowDebug(false)}
              onClear={() => setDebugLogs([])}
            />
          )}
        </div>
      </div>
    </>
  );
}
