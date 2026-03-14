export const C = {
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

export const BASE_SENSORS = {
  ph:          { value:7.4,  unit:"",    min:6.0, max:9.0, safe:[7.2,7.8], label:"Nivel de pH",    icon:"🧫", color:C.blue   },
  chlorine:    { value:1.5,  unit:"ppm", min:0.0, max:5.0, safe:[1.0,3.0], label:"Nivel de Cloro", icon:"🧪", color:C.green1 },
  temperature: { value:28.0, unit:"°C",  min:20,  max:35,  safe:[26,30],   label:"Temperatura",    icon:"🌡️", color:C.blue   },
  turbidity:   { value:2.1,  unit:"NTU", min:0,   max:5,   safe:[0,4],     label:"Turbidez",       icon:"💧", color:C.steel  },
};

export const BOOT_SEQUENCE = [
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

export function generateReading(sensors: any) {
  const fluctuate = (v: number, delta: number) => parseFloat((v + (Math.random()-0.5)*delta).toFixed(2));
  return {
    ph:          fluctuate(sensors.ph.value, 0.15),
    chlorine:    fluctuate(sensors.chlorine.value, 0.12),
    temperature: fluctuate(sensors.temperature.value, 0.3),
    turbidity:   fluctuate(sensors.turbidity.value, 0.1),
    ts:          new Date().toLocaleTimeString("es-MX", {hour:"2-digit", minute:"2-digit", second:"2-digit"}),
  };
}
