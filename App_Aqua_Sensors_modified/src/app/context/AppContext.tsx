import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { BASE_SENSORS, BOOT_SEQUENCE, generateReading } from "../lib/constants";

type Log = { tag: string; msg: string; time: string };

type AppContextType = {
  connStatus: string;
  setConnStatus: (status: string) => void;
  showConnect: boolean;
  setShowConnect: (show: boolean) => void;
  debugLogs: Log[];
  setDebugLogs: React.Dispatch<React.SetStateAction<Log[]>>;
  sensors: typeof BASE_SENSORS;
  addLog: (tag: string, msg: string) => void;
  handleConnect: () => void;
  handleDisconnect: () => void;
  isMenuOpen: boolean;
  setIsMenuOpen: (open: boolean) => void;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [connStatus, setConnStatus] = useState("disconnected");
  const [showConnect, setShowConnect] = useState(false);
  const [debugLogs, setDebugLogs] = useState<Log[]>([]);
  const [sensors, setSensors] = useState(BASE_SENSORS);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const addLog = (tag: string, msg: string) => {
    const time = new Date().toLocaleTimeString("es-MX",{hour:"2-digit",minute:"2-digit",second:"2-digit"});
    setDebugLogs(prev => [...prev.slice(-120), {tag, msg, time}]);
  };

  const handleConnect = () => {
    setConnStatus("scanning");
    addLog("SYS", "Iniciando escaneo de dispositivos...");
    setTimeout(() => {
      addLog("INFO", "Buscando AquaSensor en red WiFi...");
      setConnStatus("connecting");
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
      if (Math.random() < 0.15) addLog("INFO", "Verificando calibración del sensor de pH...");
      if (Math.random() < 0.1)  addLog("OK",   "Heartbeat ESP32 · RAM libre: 142KB");
    }, 2000);
    return () => clearInterval(interval);
  }, [connStatus]);

  return (
    <AppContext.Provider value={{
      connStatus, setConnStatus,
      showConnect, setShowConnect,
      debugLogs, setDebugLogs,
      sensors,
      addLog,
      handleConnect,
      handleDisconnect,
      isMenuOpen, setIsMenuOpen
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
}
