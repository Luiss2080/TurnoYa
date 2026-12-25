# Imágenes para generar con Codex — TurnoYa

> Objetivo: que TurnoYa tenga el mismo acabado visual que **CrucePass**: logo 3D con escena, cabecera de login con
> escena a la derecha y zona libre a la izquierda, pie de login con ola oscura, cabecera de inicio con curva,
> ilustraciones de bienvenida y de estados vacíos, y un catálogo propio (categorías de servicios).

## Cómo usar este archivo

1. Cada prompt se pega en Codex con el **estilo común** (sección 1) al principio y las **restricciones** al final.
2. Se genera grande y se redimensiona al **tamaño final** indicado (Pillow), centrado sobre lienzo transparente si
   corresponde. Cada PNG pesa menos de 500 KB.
3. Se guarda con el nombre exacto en `assets/images/<tipo>/` (una subcarpeta por tipo).
4. Se revisa cada imagen (sin texto, sin marcas, transparencia real) y se hace un commit por imagen
   («Imagen: <nombre>»). El catálogo central está en `src/ui/imagenes.ts`.

## 1. Estilo común y restricciones

```
Estilo: ilustración 3D semirrealista, brillante y limpia, tipo ícono premium de iOS/Android, luz suave de estudio,
sombras suaves, bordes nítidos. Paleta rosa de TurnoYa: rosa #EC4899, rosa profundo #BE185D, vino #831843,
rosa claro #FCE7F3, con violeta #8B5CF6 como acento y toques dorados #FBBF24 solo en brillos pequeños.
```

```
Restricciones: sin texto, sin letras, sin números, sin logos ni marcas reales (tampoco en frascos, tijeras, máquinas,
toallas ni carteles: todo es genérico), sin rostros realistas identificables (las personas, si aparecen, son pequeñas,
estilizadas, de espaldas o de perfil), sin marcas de agua, sin el logotipo de ninguna aplicación de mensajería.
El verde no domina. Alta definición.
```

## 2. Concepto visual

Un **local de turnos moderno** en Santa Cruz: un sillón de barbería tapizado en rosa, un espejo redondo con luz,
tijeras, peine y secador genéricos, y un **calendario rosa con un reloj y un check** que representa el turno
reservado. Para consultorios y estéticas aparecen una camilla y una maceta con plantas. Luz de mañana limpia.

## 3. Paleta

| Token | Hex | Uso |
|---|---|---|
| `primario` | `#EC4899` | Rosa principal: calendario, sillón, brillos |
| `secundario` | `#BE185D` | Rosa profundo: sombras e inicio de los degradados |
| `profundo` | `#831843` | Vino: olas oscuras y siluetas (equivale al petróleo de CrucePass) |
| `claro` | `#FCE7F3` | Fondos suaves y cielos |
| `fondo` | `#FDF2F8` | Color al que se funden las curvas inferiores |
| `acento` | `#8B5CF6` | Violeta: detalles y destellos |

## 4. La fórmula CrucePass, adaptada

| Pieza en CrucePass | Equivalente en TurnoYa | Final |
|---|---|---|
| `logo.png` | `marca/app-icon.png`: calendario rosa con reloj y tijeras, arco vino | 1024×1024 opaco |
| — | `marca/adaptive-icon.png`: mismo motivo sin fondo, centrado en el 66 % | 1024×1024 transparente |
| — | `marca/splash.png`: motivo al centro sobre degradado vino → rosa | 1242×2436 opaco |
| — | `marca/favicon.png`: el ícono reducido | 196×196 opaco |
| `cabecera_login.png` | `cabeceras/cabecera-login.png`: escena del local a la derecha, izquierda libre clara, base blanca con curva rosa | 1536×977 opaco |
| `pie_login.png` | `cabeceras/pie-login.png`: ola vino `#5B0E30` → rosa `#DB2777` de izquierda a derecha con siluetas tenues de tijeras y peines | 1536×466 opaco |
| `cabecera_estudiante.png` | `cabeceras/cabecera-inicio.png`: sillón, espejo y calendario a la derecha, izquierda libre, curva inferior que se funde con `#FDF2F8` | 1536×685 opaco |
| Bienvenida | `ilustraciones/onboarding-1..3.png` | 900×600 transparente |
| Estados vacíos | `vacios/*.png` | 640×640 transparente |
| Catálogo propio | `categorias/*.png` (servicios) | 512×512 transparente |

## 5. Prompts

### 5.1 Ícono — `marca/app-icon.png`
```
Ícono de aplicación móvil para "TurnoYa", una app para reservar turnos en barberías, peluquerías y consultorios.
Cuadrado con esquinas muy redondeadas (radio ~22 %) que ocupa todo el lienzo. En primer plano un calendario de
escritorio rosa #EC4899 con anillas, una hoja blanca con un check grueso rosa profundo y un pequeño reloj
redondo blanco delante; a un costado unas tijeras de peluquería plateadas cruzadas con un peine rosa claro.
Fondo: degradado diagonal de vino #831843 (abajo a la izquierda) a rosa #EC4899 (arriba a la derecha) con un brillo
suave arriba. Un arco grueso vino con un filo brillante rosa claro recorre el borde inferior izquierdo.
```

### 5.2 Ícono adaptable — `marca/adaptive-icon.png`
```
El mismo calendario rosa con check, reloj y tijeras del ícono, sin el cuadrado de fondo, centrado y ocupando el 66 %
del lienzo, con fondo totalmente transparente.
```

### 5.3 Splash — `marca/splash.png`
```
Pantalla de inicio vertical: degradado de vino #831843 arriba a rosa #EC4899 abajo, con ondas suaves translúcidas.
En el centro, más pequeño (un tercio del ancho), el calendario rosa con check, reloj y tijeras del ícono, con una
sombra suave. Nada más.
```

### 5.4 Cabecera del login — `cabeceras/cabecera-login.png`
```
Escena horizontal panorámica. A la derecha (60 % del ancho), el interior de un local de turnos moderno: un sillón de
barbería tapizado en rosa #EC4899 frente a un espejo redondo con aro de luz, una repisa con frascos genéricos sin
etiqueta, unas tijeras y un secador sobre un carrito, una planta, y un calendario rosa grande en la pared con un check.
La mitad izquierda queda libre: pared rosa muy claro #FCE7F3 casi lisa, para poner encima el nombre de la app.
Abajo, una base blanca con una curva suave rosa que sube de izquierda a derecha.
```

### 5.5 Pie del login — `cabeceras/pie-login.png`
```
Franja horizontal: ola ancha que sube desde la izquierda, con degradado de izquierda a derecha de vino #5B0E30 a rosa
#DB2777. Encima, muy tenues (opacidad 15 %), siluetas de tijeras, peines, un secador y un reloj. La parte de arriba
de la imagen es blanca y la ola ocupa los dos tercios inferiores. Sin personas.
```

### 5.6 Cabecera del inicio — `cabeceras/cabecera-inicio.png`
```
Escena horizontal con fondo de degradado vino #831843 a rosa #BE185D. A la derecha (45 % del ancho): un sillón de
barbería rosa, un espejo con luz y un calendario flotante con un reloj, con brillos violeta #8B5CF6. La izquierda
queda libre, solo con el degradado oscuro (ahí van el saludo y el nombre en blanco). Abajo, una curva suave que se
funde con #FDF2F8.
```

### 5.7 Bienvenida — `ilustraciones/onboarding-1..3.png` (transparentes)
```
1: Un teléfono con una agenda de turnos de colores en pantalla, al lado un sillón de barbería y unas tijeras: "reserva
   en segundos". 2: Un calendario rosa con una flecha circular violeta (reprogramar) y una burbuja de chat genérica
   rosa con un reloj (recordatorio). 3: Una caja registradora pequeña rosa con monedas doradas y un gráfico de barras
   (caja del día y estadísticas). Cada una sobre fondo totalmente transparente, con una sombra suave debajo.
```

### 5.8 Estados vacíos — `vacios/*.png` (transparentes)
Estilo de los vacíos: un objeto principal 3D centrado sobre una mancha circular rosa claro #FCE7F3, con dos o tres
destellos violeta pequeños. Fondo totalmente transparente.

| Archivo | Objeto principal |
|---|---|
| `vacio-agenda.png` | Calendario rosa abierto en blanco con un reloj pequeño |
| `vacio-clientes.png` | Dos tarjetas de contacto rosa con siluetas genéricas |
| `vacio-servicios.png` | Tijeras, peine y un frasco genérico sobre una bandeja rosa |
| `vacio-profesionales.png` | Un sillón de barbería vacío con una capa doblada encima |
| `vacio-espera.png` | Un reloj de arena rosa con una silla de sala de espera |
| `vacio-caja.png` | Una caja registradora pequeña cerrada con una moneda dorada |
| `vacio-recordatorios.png` | Una campana rosa con una burbuja de chat genérica |
| `vacio-busqueda.png` | Una lupa rosa sobre un calendario |
| `vacio-error.png` | Un calendario con una nube de tormenta pequeña y un signo de alerta sin letras |
| `vacio-notificaciones.png` | Una campana dormida con una luna pequeña |
| `vacio-favoritos.png` | Una estrella rosa brillante sobre un cojín |
| `vacio-ayuda.png` | Un salvavidas rosa y blanco con una burbuja de chat |
| `vacio-historial.png` | Un libro de registros abierto con una pluma y un reloj |
| `vacio-equipo.png` | Tres sillones pequeños en fila, rosa, violeta y celeste |

### 5.9 Categorías de servicios — `categorias/*.png` (transparentes)
Objeto único 3D centrado, ocupando el 80 %, fondo totalmente transparente, paleta rosa con detalles violeta.

| Archivo | Objeto |
|---|---|
| `categoria-corte.png` | Tijeras de peluquería abiertas con un mechón de pelo |
| `categoria-barba.png` | Navaja de barbero cerrada con brocha de afeitar |
| `categoria-color.png` | Tazón de tinte con pincel y mechón rosa |
| `categoria-unas.png` | Frasco de esmalte rosa con una lima |
| `categoria-facial.png` | Frasco de crema con hojas y una mascarilla de rodajas de pepino |
| `categoria-consulta.png` | Estetoscopio rosa con un portapapeles sin texto |
| `categoria-otro.png` | Una estrella brillante sobre un cojín redondo |

## 6. Lista de control

- [ ] Sin texto, letras ni números; sin marcas.
- [ ] Transparencia real (canal alfa) en las que la piden; sin esquinas negras.
- [ ] Tamaño final exacto y menos de 500 KB.
- [ ] Un commit por imagen.

## Inventario

**Estado (25/12/2026): las 31 imágenes son dibujadas, no de Codex.** Codex respondió, pero sin su herramienta de
imágenes, así que con autorización del usuario se dibujaron como ilustraciones vectoriales SVG (planas, con
degradados suaves, sombras y volumen, en la paleta rosa con acento violeta de la sección 3, sin texto ni marcas) y se
convirtieron a PNG con resvg, con la medida final de la sección 4 y transparencia real donde corresponde. Reemplazan
a las provisionales anteriores. Un commit por imagen («Imagen: <nombre>»).

| Grupo | Origen | Contenido |
|---|---|---|
| `marca/` (app-icon, adaptive-icon, splash, favicon) | Dibujada | Calendario rosa con check, reloj violeta, tijeras y peine; arco vino |
| `cabeceras/` | Dibujada | Local con sillón rosa, espejo con aro de luz, repisa de frascos, carrito y planta; ola vino a rosa en el pie |
| `ilustraciones/onboarding-1..3` | Dibujada | Reserva desde el teléfono, reprogramar y recordar, caja del día con gráfico |
| `vacios/` (14) | Dibujada | Un objeto por estado vacío sobre mancha rosa claro con destellos violeta |
| `categorias/` (7) | Dibujada | Corte, barba, color, uñas, facial, consulta y otro |

Cuando Codex vuelva a tener su herramienta de imágenes, se pueden regenerar con los prompts de la sección 5 en las
mismas rutas (sin tocar código).
