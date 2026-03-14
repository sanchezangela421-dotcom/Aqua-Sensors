import { useNavigate } from 'react-router';
import { C } from '../lib/constants';

export default function Login() {
  const navigate = useNavigate();

  const handleLogin = () => {
    navigate('/');
  };

  return (
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>
      <div style={{background:`linear-gradient(135deg, ${C.navy} 0%, ${C.blue} 100%)`,padding:"64px 24px 40px",flexShrink:0}}>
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
        <div onClick={handleLogin} style={{background:`linear-gradient(135deg, ${C.blue}, ${C.navy})`,borderRadius:"14px",padding:"16px",textAlign:"center",color:C.white,fontFamily:"'Space Grotesk',sans-serif",fontWeight:"700",fontSize:"15px",cursor:"pointer",marginBottom:"12px",boxShadow:`0 4px 20px ${C.blue}50`}}>Iniciar Sesión</div>
        <div onClick={handleLogin} style={{border:`1.5px solid ${C.blue}`,borderRadius:"14px",padding:"14px",textAlign:"center",color:C.blue,fontFamily:"'DM Sans',sans-serif",fontSize:"14px",cursor:"pointer",marginBottom:"20px"}}>Entrar en modo demo</div>
        <p style={{textAlign:"center",color:C.blue,fontSize:"13px",fontFamily:"'DM Sans',sans-serif"}}>¿Olvidaste tu contraseña?</p>
      </div>
    </div>
  );
}
