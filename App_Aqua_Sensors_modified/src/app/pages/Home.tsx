import { C } from '../lib/constants';
import { useAppContext } from '../context/AppContext';
import { Header, Gauge, Thermometer } from '../components/ui/Shared';

export default function Home() {
  const { sensors, connStatus, setShowConnect } = useAppContext();

  const gaugeItems = [
    {key:"ph",       barColor:C.blue,   unit:""},
    {key:"chlorine", barColor:C.green1, unit:"ppm"},
  ];

  const tempData = (sensors as any).temperature;
  const tempIsOk = tempData.value >= tempData.safe[0] && tempData.value <= tempData.safe[1];

  return (
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>
      <Header title="¡Hola, Emmanuel!" subtitle="Estado en tiempo real" connStatus={connStatus} onConnectClick={() => setShowConnect(true)}/>
      <div style={{flex:1,overflowY:"auto",background:C.bg,padding:"16px", paddingBottom: "24px"}}>

        {connStatus==="connected" && (
          <div style={{
            background:"#F0FDF4", border:`1px solid ${C.green1}40`,
            borderRadius:"12px", padding:"8px 14px", marginBottom:"14px",
            display:"flex", alignItems:"center", gap:"8px",
          }}>
            <div style={{width:"7px",height:"7px",borderRadius:"50%",background:C.green2,animation:"pulse-custom 1.5s infinite"}}/>
            <span style={{color:C.green1,fontSize:"12px",fontFamily:"'DM Sans',sans-serif",fontWeight:"600"}}>
              Recibiendo datos del prototipo en tiempo real
            </span>
          </div>
        )}

        {/* pH and Chlorine gauges */}
        {gaugeItems.map(s => {
          const data = (sensors as any)[s.key];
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
              <div style={{height:"120px", marginTop: "10px"}}>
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

        {/* Temperature - Thermometer */}
        <div style={{background:C.card,borderRadius:"20px",padding:"18px",marginBottom:"14px",boxShadow:"0 2px 12px rgba(35,64,89,0.08)"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"8px"}}>
            <div style={{display:"flex",alignItems:"center",gap:"8px"}}>
              <span style={{fontSize:"16px"}}>{tempData.icon}</span>
              <span style={{color:C.text,fontFamily:"'Space Grotesk',sans-serif",fontWeight:"600",fontSize:"14px"}}>{tempData.label}</span>
            </div>
            <span style={{background:tempIsOk?`${C.green1}18`:"#FEF3C7",border:`1px solid ${tempIsOk?C.green1:"#F59E0B"}`,borderRadius:"20px",padding:"3px 10px",color:tempIsOk?C.green1:"#D97706",fontSize:"11px",fontFamily:"'DM Sans',sans-serif",fontWeight:"600"}}>
              {tempIsOk?"Óptimo":"Alerta"}
            </span>
          </div>
          <div style={{height:"140px", marginTop: "10px"}}>
            <Thermometer value={tempData.value} min={tempData.min} max={tempData.max} safeMin={tempData.safe[0]} safeMax={tempData.safe[1]} unit="°C"/>
          </div>
          <p style={{textAlign:"center",color:C.text,fontSize:"20px",fontFamily:"'Space Grotesk',sans-serif",fontWeight:"700",margin:"8px 0 4px"}}>
            {tempData.value}°C
          </p>
          <p style={{textAlign:"center",color:C.muted,fontSize:"11px",fontFamily:"'DM Sans',sans-serif",margin:"0 0 12px"}}>
            Rango: {tempData.safe[0]} – {tempData.safe[1]} °C
          </p>
          <p style={{color:C.muted,fontSize:"11px",fontFamily:"'DM Sans',sans-serif",margin:"0 0 6px"}}>📈 Variación hoy</p>
          <div style={{display:"flex",alignItems:"flex-end",gap:"5px",height:"40px"}}>
            {[65,55,70,60,80,72,75,68,85,78].map((h,i)=>(
              <div key={i} style={{flex:1,height:`${h}%`,background:`${C.blue}CC`,borderRadius:"4px 4px 0 0"}}/>
            ))}
          </div>
          <div style={{display:"flex",justifyContent:"space-between",marginTop:"3px"}}>
            {["21h","3h","9h","15h","20h"].map(t=>(
              <span key={t} style={{color:C.muted,fontSize:"9px",fontFamily:"'DM Sans',sans-serif"}}>{t}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}