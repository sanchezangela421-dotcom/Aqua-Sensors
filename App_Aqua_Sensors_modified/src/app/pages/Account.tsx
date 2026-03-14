import { useNavigate } from 'react-router';
import { C } from '../lib/constants';

export default function Account() {
  const navigate = useNavigate();
  return (
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>
      <div style={{background:`linear-gradient(135deg, ${C.navy} 0%, ${C.blue} 100%)`,padding:"64px 24px 40px",flexShrink:0,display:"flex",flexDirection:"column",alignItems:"center"}}>
        <div style={{width:"72px",height:"72px",borderRadius:"24px",background:"rgba(255,255,255,0.2)",border:"2px solid rgba(255,255,255,0.35)",display:"flex",alignItems:"center",justifyContent:"center",color:C.white,fontSize:"22px",fontFamily:"'Space Grotesk',sans-serif",fontWeight:"700",marginBottom:"12px"}}>EG</div>
        <div style={{color:C.white,fontFamily:"'Space Grotesk',sans-serif",fontWeight:"700",fontSize:"18px"}}>Emmanuel García</div>
        <div style={{color:"rgba(255,255,255,0.6)",fontSize:"12px",fontFamily:"'DM Sans',sans-serif",marginTop:"4px"}}>Administrador</div>
      </div>
      <div style={{flex:1,overflowY:"auto",background:C.bg,padding:"16px", paddingBottom: "24px"}}>
        {[
          {title:"DATOS PERSONALES",rows:[{label:"Nombre",value:"Emmanuel García"},{label:"Correo",value:"emmanuel@email.com"},{label:"Teléfono",value:"+52 81 1234 5678"},{label:"Rol",value:"Administrador"}]},
          {title:"INFORMACIÓN DE LA CUENTA",rows:[{label:"Miembro desde",value:"Enero 2025"},{label:"Última sesión",value:"Hoy"}]},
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
        <div onClick={() => navigate('/account/edit')} style={{background:`linear-gradient(135deg, ${C.blue}, ${C.navy})`,borderRadius:"16px",padding:"16px",textAlign:"center",color:C.white,fontFamily:"'Space Grotesk',sans-serif",fontWeight:"700",fontSize:"14px",cursor:"pointer",boxShadow:`0 4px 20px ${C.blue}40`}}>✏️ Editar Perfil</div>
      </div>
    </div>
  );
}