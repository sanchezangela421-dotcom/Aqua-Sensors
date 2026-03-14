import { Outlet, useNavigate, useLocation } from 'react-router';
import { Settings, Bell, Info, LogOut } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { ConnectModal, ConnBadge } from './ui/Shared';
import { C } from '../lib/constants';

const navItems = [
  {id:"/", icon:"🏠", label:"Inicio"},
  {id:"/reports",  icon:"📋", label:"Reportes"},
  {id:"/account",    icon:"👤", label:"Cuenta"},
  {id:"/pool",   icon:"🏊", label:"Alberca"},
];

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { 
    isMenuOpen, setIsMenuOpen,
    showConnect, setShowConnect,
    connStatus, handleConnect, handleDisconnect,
  } = useAppContext();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Side Menu Overlay */}
      {isMenuOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40 rounded-[44px]"
            style={{ position: 'absolute', inset: 0, zIndex: 40, background: 'rgba(0,0,0,0.5)' }}
            onClick={() => setIsMenuOpen(false)}
          />
          <div style={{
            position: 'absolute', left: 0, top: 0, bottom: 0, width: '280px',
            background: `linear-gradient(to bottom, ${C.blue}, ${C.navy})`,
            zIndex: 50, display: 'flex', flexDirection: 'column',
            borderTopLeftRadius: '44px', borderBottomLeftRadius: '44px'
          }}>
            <div style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px', marginTop: '20px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.white, fontSize: '20px', fontWeight: 'bold' }}>
                  EG
                </div>
                <div style={{ color: C.white }}>
                  <div style={{ fontWeight: 600, fontFamily: "'Space Grotesk', sans-serif" }}>Emmanuel García</div>
                  <div style={{ fontSize: '12px', opacity: 0.9, fontFamily: "'DM Sans', sans-serif" }}>emmanuel@email.com</div>
                </div>
              </div>
            </div>

            <div style={{ flex: 1, background: C.white, display: 'flex', flexDirection: 'column' }}>
              <button className="w-full flex items-center gap-3 px-6 py-4 hover:bg-gray-50 text-left border-b border-gray-100 cursor-pointer" style={{ color: C.text, fontFamily: "'DM Sans', sans-serif" }}>
                <Settings size={20} color={C.blue} />
                <span>Configuración</span>
              </button>
              <button className="w-full flex items-center gap-3 px-6 py-4 hover:bg-gray-50 text-left border-b border-gray-100 cursor-pointer" style={{ color: C.text, fontFamily: "'DM Sans', sans-serif" }}>
                <Bell size={20} color={C.blue} />
                <span>Notificaciones</span>
              </button>
              <button className="w-full flex items-center gap-3 px-6 py-4 hover:bg-gray-50 text-left border-b border-gray-100 cursor-pointer" style={{ color: C.text, fontFamily: "'DM Sans', sans-serif" }}>
                <Info size={20} color={C.blue} />
                <span>Acerca de</span>
              </button>
              
              <div style={{ flex: 1 }} />
              
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate('/login');
                }}
                className="w-full flex items-center gap-3 px-6 py-4 text-red-500 hover:bg-red-50 text-left border-t border-gray-200 cursor-pointer"
                style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}
              >
                <LogOut size={20} />
                <span>Cerrar Sesión</span>
              </button>
            </div>
          </div>
        </>
      )}

      <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>
        <Outlet />
      </div>

      <div style={{flexShrink:0}}>
        {/* Nav tabs */}
        <div style={{
          display:"flex", background:C.white,
          borderTop:`1px solid #E0EAF1`, padding:"6px 0 18px",
        }}>
          {navItems.map(item => {
            const active = isActive(item.id);
            return (
              <div key={item.id} onClick={() => navigate(item.id)} style={{
                flex:1, display:"flex", flexDirection:"column", alignItems:"center",
                gap:"2px", cursor:"pointer", padding:"6px 0",
              }}>
                <span style={{fontSize:"20px", filter:active?`drop-shadow(0 0 3px ${C.blue})`:"none"}}>
                  {item.icon}
                </span>
                <span style={{
                  fontSize:"10px", fontFamily:"'DM Sans',sans-serif",
                  color:active?C.blue:C.muted,
                  fontWeight:active?"600":"400",
                }}>{item.label}</span>
                {active && <div style={{width:"20px",height:"2px",background:C.blue,borderRadius:"1px"}}/>}
              </div>
            )
          })}
        </div>
      </div>

      {/* Overlays */}
      {showConnect && (
        <ConnectModal
          status={connStatus}
          onConnect={handleConnect}
          onDisconnect={handleDisconnect}
          onClose={() => setShowConnect(false)}
        />
      )}
    </>
  );
}
