import { Outlet } from 'react-router';
import { C } from '../lib/constants';
import { Toaster } from 'sonner';

export default function RootLayout() {
  return (
    <>
      <Toaster position="top-center" richColors />
      <style>{`
        * { box-sizing:border-box; -webkit-font-smoothing:antialiased; }
        ::-webkit-scrollbar { display:none; }
        @keyframes pulse-custom { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(0.85)} }
      `}</style>
      <div style={{minHeight:"100vh",background:`linear-gradient(160deg, ${C.navy} 0%, #1a3a52 100%)`,display:"flex",justifyContent:"center",alignItems:"center",padding:"20px"}}>
      <div style={{
        width:"375px", height:"780px", maxWidth: "100%", maxHeight: "100vh",
        background:C.bg, borderRadius:"44px",
        border:`2px solid ${C.steel}40`,
        boxShadow:`0 0 0 1px rgba(0,0,0,0.3), 0 40px 80px rgba(0,0,0,0.5), 0 0 40px ${C.blue}20`,
        display:"flex", flexDirection:"column",
        overflow:"hidden", position:"relative",
      }}>
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0,
          padding:"12px 24px 0", display:"flex", justifyContent:"space-between",
          background: "transparent",
          zIndex:20, pointerEvents: "none"
        }}>
          <span style={{color:C.white,fontSize:"13px",fontWeight:"600",fontFamily:"'Space Grotesk',sans-serif", textShadow: "0 1px 3px rgba(0,0,0,0.3)"}}>9:41</span>
          <div style={{width:"90px",height:"22px",background:"rgba(0,0,0,0.4)",borderRadius:"11px"}}/>
          <span style={{color:C.white,fontSize:"12px", textShadow: "0 1px 3px rgba(0,0,0,0.3)"}}>5G 🔋</span>
        </div>
        
        <Outlet />
      </div>
    </div>
    </>
  );
}