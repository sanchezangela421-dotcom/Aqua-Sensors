# PROMPT FIGMA MAKE — AQUA SENSOR'S APP MÓVIL

Rediseña esta aplicación móvil de monitoreo de albercas IoT llamada **AquaSensors** (subtítulo: *Control Water Quality*). Las imágenes adjuntas muestran el prototipo actual — mantén la misma estructura de pantallas y componentes, pero aplica la nueva identidad visual basada en la paleta del logo oficial.

---

## 🎨 PALETA DE COLORES — APLICAR EXACTAMENTE

| Nombre          | HEX       | Dónde usar                                        |
|-----------------|-----------|---------------------------------------------------|
| Azul marino     | `#234059` | Headers, fondo nav activo, textos principales     |
| Azul brillante  | `#0B7ABF` | Botones primarios, gráfica pH, acentos, links     |
| Gris azulado    | `#5D7A8C` | Textos secundarios, bordes, gráfica temperatura   |
| Verde medio     | `#3FA64E` | Gráfica cloro, badges "Óptimo", estados OK        |
| Verde brillante | `#3BA60A` | Puntos activos, indicadores en vivo               |
| Blanco          | `#FFFFFF` | Tarjetas, fondos de formularios                   |
| Fondo           | `#F0F4F7` | Background general de todas las pantallas         |

**⛔ ELIMINAR COMPLETAMENTE:** Todo el morado/violeta (`#7B2FBE`, `#A855F7` o cualquier tono púrpura) que se ve en el prototipo actual.

**Gradiente del header:** siempre `#234059` → `#0B7ABF` en dirección 135°.

---

## 🔤 TIPOGRAFÍA

- **Títulos y valores numéricos grandes:** Space Grotesk Bold / SemiBold
- **Etiquetas, cuerpo, subtextos:** DM Sans Regular / Medium
- Tamaños: Título pantalla 22px · Valor sensor 28–32px · Etiqueta campo 10px uppercase · Cuerpo 13–14px

---

## 📱 ESTRUCTURA GENERAL

**Bottom Navigation Bar** con 4 tabs (iconos + texto):
`🏠 Inicio` · `📋 Reportes` · `👤 Cuenta` · `🏊 Alberca`

Tab activo: icono con glow azul `#0B7ABF` + texto azul + línea de subrayado azul de 20px.

**Barra de debug/conexión** (entre el contenido y el bottom nav):
- Lado izquierdo: badge de estado de conexión con punto animado
- Lado derecho: botón `🖥️ Debug` con fondo oscuro `#1E3448`
- Fondo de esta barra: `#0D1B2A`

---

## 📋 PANTALLAS

---

### 1. LOGIN
- Header con gradiente `#234059 → #0B7ABF`, logo `💧 AquaSensors` + "CONTROL WATER QUALITY" espaciado
- Card blanca sube desde abajo (border-radius 28px top, margin-top negativo)
- Campo **Correo electrónico**: fondo `#FFFFFF`, borde `#D0DDE8`, radius 14px
- Campo **Contraseña**: igual, con icono ojo toggle
- Botón **"Iniciar Sesión"**: gradiente `#0B7ABF → #234059`, texto blanco, sombra azul, radius 14px
- Botón **"Entrar en modo demo"**: borde `#0B7ABF`, texto `#0B7ABF`, fondo transparente
- Link **"¿Olvidaste tu contraseña?"**: texto `#0B7ABF`, centrado

---

### 2. INICIO (Dashboard)
*(Ver captura adjunta: pantalla con gauges de pH y Cloro)*

Header gradiente: "¡Hola, Emmanuel!" + "Estado en tiempo real" + botón `📡 Conectar` a la derecha (fondo semitransparente blanco, radius 10px).

**Banner de estado en vivo** (cuando está conectado):
- Fondo `#F0FDF4`, borde `#3FA64E40`, radius 12px
- Punto verde animado + texto "Recibiendo datos del prototipo en tiempo real"

**Tarjeta pH** (card blanca, radius 20px, sombra suave):
- Header: `🧫 Nivel de pH` + badge **"Óptimo"** (fondo `#3FA64E18`, borde verde, texto verde `#3FA64E`)
- Gauge semicircular (media luna): 4 segmentos izq→der: verde `#3FA64E` · verde claro `#A8D870` · amarillo `#F59E0B` · rojo `#EF4444`
- Aguja negra con pivote negro apuntando al valor actual
- Valor centrado: **7.4** en Space Grotesk Bold 28px, color `#1A2E3D`
- "Rango: 7.2 – 7.8" en gris debajo
- Mini gráfica de barras azules `#0B7ABF` con horas 21h·3h·9h·15h·20h
- Etiqueta "📈 Variación hoy" en gris sobre la gráfica

**Tarjeta Cloro** (igual que pH):
- Ícono `🧪 Nivel de Cloro` + badge Óptimo
- Gauge idéntico, aguja apuntando a 1.5 ppm
- Barras de gráfica en verde `#3FA64E`
- "Rango: 0.0 – 5.0 ppm"

**Tarjeta Temperatura**:
- Ícono `🌡️ Temperatura` + badge Óptimo
- Termómetro vertical con relleno azul `#0B7ABF` hasta 28°C
- Valor grande **28.0°C** azul
- "✓ Temperatura ideal" en verde bold + "Rango: 26 – 30°C"
- Barras de gráfica en azul `#0B7ABF`

---

### 3. REPORTES
*(Ver captura adjunta: pantalla con gráficas de barras por parámetro)*

Header gradiente: "Reportes" + "Descarga tus datos históricos"

**Una tarjeta por parámetro** (pH, Cloro, Temperatura):

- Punto de color + nombre como título (pH = `#0B7ABF`, Cloro = `#3FA64E`, Temperatura = `#5D7A8C`)
- **Tabs de período**: `Día` (activo: fondo del color del parámetro, texto blanco) · `Semana` · `Quincenal` · `Mensual` (fondo transparente, borde `#D0DDE8`, texto gris)
- Gráfica de barras con el color del parámetro, eje X con horas
- **Botón de descarga** con gradiente `color_param → #234059`:
  - `⬇️ Descargar PDF – [Parámetro]`
  - Subtexto: "Diario · 6/3/2026" en blanco semitransparente

---

### 4. MI ALBERCA
*(Ver capturas adjuntas: vista 3D + formulario + cálculo de químicos)*

Header gradiente: `← Mi Alberca`

**Card Vista 3D** (gradiente oscuro `#234059 → #0B7ABF`, radius 20px):
- "VISTA 3D" en uppercase gris espaciado
- Ilustración isométrica de alberca rectangular azul con carriles y líneas de agua
- "25.0m × 12.5m × 2.0m profundidad • 6 carriles" en blanco semitransparente

**Card Medidas de la Alberca** (blanca):
- `📐 MEDIDAS DE LA ALBERCA` en uppercase gris muted
- Grid de campos con fondo `#F5F8FB`, borde `#D0DDE8`, radius 12px:
  - Full width: Nombre / Identificador → "Alberca Principal"
  - 2 columnas: Largo(M) "25.0" · Ancho(M) "12.5"
  - 2 columnas: Prof.Mín.(M) "1.2" · Prof.Máx.(M) "2.0"
  - 2 columnas: Carriles "6" · Tipo dropdown "Olímpica ▾"
- Botón `💾 Guardar Medidas`: gradiente `#0B7ABF → #234059`, radius 14px

**Card Cálculo Estimado de Químicos**:
- Fondo tinte verde `rgba(63,166,78,0.08)`, borde `rgba(63,166,78,0.25)`, radius 20px
- `🧪 CÁLCULO ESTIMADO DE QUÍMICOS` en verde `#3FA64E` uppercase
- Filas con separadores verdes:
  - Volumen total → 500 m³
  - Cloro recomendado → 0.75 kg/día
  - Ajustador de pH → 400 g/semana
  - Clarificador → 1.6 L/semana

---

### 5. CUENTA / PERFIL
*(Ver captura adjunta: perfil con datos personales)*

Header full gradiente con avatar centrado "EG" (fondo `rgba(255,255,255,0.2)`, borde blanco semitransparente, radius 24px), nombre y rol en blanco.

**Card "DATOS PERSONALES"** (blanca, radius 20px):
- Filas con separadores `#EEF3F7`:
  Nombre · Correo · Teléfono · Rol

**Card "INFORMACIÓN DE LA CUENTA"**:
- Miembro desde · Última sesión · Plan → valor "Pro ✓" en `#0B7ABF` bold

**Botón "✏️ Editar Perfil"**: gradiente `#0B7ABF → #234059`, blanco, radius 16px, sombra azul

---

### 6. MODAL: CONECTAR PROTOTIPO
*(Aparece desde el botón del header o el badge de la barra debug)*

Sheet que sube desde abajo con handle pill gris arriba.

**Selector de protocolo** (2 opciones en grid):
- `📡 WiFi` (activo: fondo `#0B7ABF12`, borde azul) · `🔵 BLE` (inactivo)
- Subtexto de cada uno: IP / nombre del device

**Card de dispositivo**:
- Ícono `🔌` en cuadro gradiente azul + "ESP32 AquaSensor v1.0" + "4 sensores · Firmware 1.0.3"
- Badge de estado de conexión a la derecha

**Botón de acción** (cambia según estado):
- Desconectado: `📡 Conectar al prototipo` → gradiente azul
- Buscando: `🔍 Buscando dispositivos...` → mismo gradiente
- Conectando: `⏳ Estableciendo conexión...`
- Conectado: 2 botones — `🔌 Desconectar` (borde rojo) + `✅ Ver datos en vivo` (gradiente verde)

---

### 7. PANEL DEBUG / MONITOR SERIAL
*(Pantalla completa que se superpone al tocar el botón Debug)*

Fondo terminal oscuro `#050D18`, radius igual al frame del teléfono.

**Header del debug** (fondo `#0D1B2A`, borde inferior `#1E3448`):
- `🖥️ Monitor Serial` + "9600 baud" en gris monospace
- Botones: `🗑 Limpiar` y `✕ Cerrar` (fondo `#1E3448`, radius 8px)
- Badge de estado de conexión

**Terminal de logs** (scroll vertical):
- Fondo `#050D18`, fuente monospace 11px, interlineado 1.7
- Columnas por línea:
  - `HH:MM:SS` en gris oscuro `#334155`
  - `[TAG]` con colores: `[INFO]` azul `#60A5FA` · `[OK]` verde `#34D399` · `[WARN]` amarillo `#FBBF24` · `[ERR]` rojo `#F87171` · `[DATA]` púrpura suave `#A78BFA` · `[SYS]` gris `#94A3B8`
  - Mensaje: gris claro para INFO/OK, violeta para DATA
- Ejemplo de líneas:
  ```
  09:41:00  [SYS]  AquaSensors ESP32 v1.0 iniciando...
  09:41:01  [OK]   WiFi conectado · IP: 192.168.1.105
  09:41:03  [DATA] pH:7.42 | Cl:1.51ppm | T:28.1°C | Turb:2.0NTU
  ```

**Barra de input inferior** (fondo `#0D1B2A`, borde superior `#1E3448`):
- `>` en verde + campo de texto oscuro + botón "Enviar" azul

---

## 🎨 REGLAS DE ESTILO GLOBALES

- **Tema:** Light mode con headers oscuros en gradiente azul marino
- **Bordes redondeados:** mínimo 12px · tarjetas 20px · modales 28px · teléfono 44px
- **Sombras de tarjetas:** `0 2px 12px rgba(35, 64, 89, 0.08)`
- **Badge OK:** fondo `rgba(63,166,78,0.1)` + borde `#3FA64E40` + texto `#3FA64E`
- **Badge Alerta:** fondo `rgba(245,158,11,0.1)` + borde `#F59E0B` + texto `#D97706`
- **Punto animado de "en vivo":** círculo 7px con pulse animation
- **Sin esquinas cuadradas** en ningún elemento
- **Íconos:** emojis nativos o line icons delgados, sin relleno sólido

---

## 📌 CONTEXTO DEL PRODUCTO

App IoT real desarrollada en México (Guadalupe, N.L.) que cumple la **NOM-245-SSA1-2010**. Sensores: pH potenciométrico, Cloro amperométrico, Temperatura DS18B20, Turbidez óptico. Hardware: ESP32 con WebSocket. Reduce 80% la intervención humana en mantenimiento de albercas.
