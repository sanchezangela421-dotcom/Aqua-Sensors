import React, { useRef, useEffect } from "react";
import { C } from "../../lib/constants";
import { useAppContext } from "../../context/AppContext";

export function Gauge({ value, min, max, safeMin, safeMax, unit }: any) {
  const pct      = Math.min(Math.max((value - min)/(max - min), 0), 1);
  const segments = [
    {from:0,    to:0.25, color:C.green1},
    {from:0.25, to:0.55, color:"#A8D870"},
    {from:0.55, to:0.75, color:"#F59E0B"},
    {from:0.75, to:1.0,  color:"#EF4444"},
  ];
  const cx=80, cy=80, r=60;
  const polar = (p: number,rad: number) => { const a=Math.PI-p*Math.PI; return {x:cx+rad*Math.cos(a), y:cy-rad*Math.sin(a)}; };
  const arc   = (p1: number,p2: number,rad: number) => { const s=polar(p1,rad),e=polar(p2,rad); return `M ${s.x} ${s.y} A ${rad} ${rad} 0 0 1 ${e.x} ${e.y}`; };
  const na    = Math.PI - pct*Math.PI;
  return (
    <svg viewBox="0 0 160 115" style={{width:"100%",height:"100%"}}>
      <path d={arc(0,1,r)} fill="none" stroke="#E8EEF3" strokeWidth="14" strokeLinecap="round"/>
      {segments.map((s,i)=>(
        <path key={i} d={arc(s.from,s.to,r)} fill="none" stroke={s.color} strokeWidth="14"
          strokeLinecap={i===0||i===segments.length-1?"round":"butt"}/>
      ))}
      <line x1={cx} y1={cy} x2={cx+50*Math.cos(na)} y2={cy-50*Math.sin(na)} stroke={C.navy} strokeWidth="3" strokeLinecap="round"/>
      <circle cx={cx} cy={cy} r={6} fill={C.navy}/>
      <text x={cx} y={cy+26} textAnchor="middle" fill={C.text}
        style={{fontSize:"20px",fontWeight:"700",fontFamily:"'Space Grotesk',sans-serif"}}>
        {value}{unit}
      </text>
    </svg>
  );
}

export function Thermometer({ value, min, max, safeMin, safeMax, unit }: any) {
  const pct = Math.min(Math.max((value - min) / (max - min), 0), 1);
  const isOk = value >= safeMin && value <= safeMax;
  const fillColor = isOk ? C.blue : value > safeMax ? "#EF4444" : "#F59E0B";
  
  const bulbR = 14;
  const tubeW = 10;
  const tubeH = 70;
  const tubeX = 80;
  const tubeBottom = 95;
  const tubeTop = tubeBottom - tubeH;
  const fillH = tubeH * pct;

  // Tick marks
  const ticks = 5;
  const tickValues: number[] = [];
  for (let i = 0; i <= ticks; i++) {
    tickValues.push(parseFloat((min + (max - min) * (i / ticks)).toFixed(1)));
  }

  return (
    <svg viewBox="0 0 160 120" style={{ width: "100%", height: "100%" }}>
      {/* Tube background */}
      <rect
        x={tubeX - tubeW / 2}
        y={tubeTop}
        width={tubeW}
        height={tubeH}
        rx={tubeW / 2}
        fill="#E8EEF3"
      />
      {/* Safe zone indicator */}
      {(() => {
        const safeMinPct = (safeMin - min) / (max - min);
        const safeMaxPct = (safeMax - min) / (max - min);
        const safeBottom = tubeBottom - tubeH * safeMinPct;
        const safeTop = tubeBottom - tubeH * safeMaxPct;
        return (
          <rect
            x={tubeX - tubeW / 2 - 1}
            y={safeTop}
            width={tubeW + 2}
            height={safeBottom - safeTop}
            fill={`${C.green1}25`}
            rx={2}
          />
        );
      })()}
      {/* Fill */}
      <rect
        x={tubeX - tubeW / 2}
        y={tubeBottom - fillH}
        width={tubeW}
        height={fillH}
        rx={tubeW / 2}
        fill={fillColor}
      />
      {/* Bulb */}
      <circle cx={tubeX} cy={tubeBottom + bulbR - 2} r={bulbR} fill="#E8EEF3" />
      <circle cx={tubeX} cy={tubeBottom + bulbR - 2} r={bulbR - 3} fill={fillColor} />
      {/* Top cap */}
      <circle cx={tubeX} cy={tubeTop} r={tubeW / 2} fill="#E8EEF3" />
      {/* Tick marks */}
      {tickValues.map((tv, i) => {
        const tPct = (tv - min) / (max - min);
        const y = tubeBottom - tubeH * tPct;
        return (
          <g key={i}>
            <line x1={tubeX + tubeW / 2 + 3} y1={y} x2={tubeX + tubeW / 2 + 9} y2={y} stroke="#B0C4D4" strokeWidth="1" />
            <text x={tubeX + tubeW / 2 + 12} y={y + 3} fill={C.muted} style={{ fontSize: "7px", fontFamily: "'DM Sans',sans-serif" }}>
              {tv}°
            </text>
          </g>
        );
      })}
      {/* Safe range labels */}
      <text x={tubeX - tubeW / 2 - 4} y={tubeBottom - tubeH * ((safeMin - min) / (max - min)) + 3} textAnchor="end" fill={C.green1} style={{ fontSize: "7px", fontFamily: "'DM Sans',sans-serif", fontWeight: "600" }}>
        {safeMin}°
      </text>
      <text x={tubeX - tubeW / 2 - 4} y={tubeBottom - tubeH * ((safeMax - min) / (max - min)) + 3} textAnchor="end" fill={C.green1} style={{ fontSize: "7px", fontFamily: "'DM Sans',sans-serif", fontWeight: "600" }}>
        {safeMax}°
      </text>
    </svg>
  );
}

export function ConnBadge({ status }: { status: string }) {
  const map: any = {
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
        animation: status==="connected"||status==="scanning" ? "pulse-custom 1.5s infinite" : "none",
      }}/>
      <span style={{color:s.color, fontSize:"11px", fontFamily:"'DM Sans',sans-serif", fontWeight:"600"}}>{s.label}</span>
    </div>
  );
}

export function Header({ title, subtitle, back, onBack, connStatus, onConnectClick }: any) {
  const { setIsMenuOpen } = useAppContext();

  return (
    <div style={{
      background:`linear-gradient(135deg, ${C.navy} 0%, ${C.blue} 100%)`,
      padding: back ? "44px 20px 20px" : "54px 20px 20px",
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
          <div 
            onClick={() => setIsMenuOpen(true)}
            style={{
              width:"36px",height:"36px",borderRadius:"10px",
              background:"rgba(255,255,255,0.15)",display:"flex",alignItems:"center",justifyContent:"center",
              fontSize:"18px",cursor:"pointer", color: C.white
            }}
          >
            ☰
          </div>
        </div>
      </div>
    </div>
  );
}

export function DebugPanel({ logs, connStatus, onClose, onClear }: any) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({behavior:"smooth"}); }, [logs]);

  const tagColor: any = { INFO:"#60A5FA", OK:"#34D399", WARN:"#FBBF24", ERR:"#F87171", DATA:"#A78BFA", SYS:"#94A3B8" };

  return (
    <div style={{
      position:"absolute", inset:0, zIndex:100,
      background:"rgba(10,20,30,0.97)",
      display:"flex", flexDirection:"column",
      borderRadius:"44px", overflow:"hidden",
    }}>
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
        {logs.map((log: any, i: number) => (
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

export function ConnectModal({ status, onConnect, onDisconnect, onClose }: any) {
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
        <div style={{width:"40px", height:"4px", background:"#E0EAF1", borderRadius:"2px", margin:"0 auto 20px"}}/>

        <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"20px"}}>
          <h3 style={{color:C.text, fontFamily:"'Space Grotesk',sans-serif", fontWeight:"700", fontSize:"18px", margin:0}}>
            Conectar Prototipo
          </h3>
          <div onClick={onClose} style={{color:C.muted, cursor:"pointer", fontSize:"18px"}}>✕</div>
        </div>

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