# Draw Steel 2.0

Proyecto local que reúne el Monster Manual, EspacioDM, las guías en PDF y los datos JSON del bestiario. Es una copia independiente; no modifica las carpetas originales.

## Requisitos

- Windows PowerShell 5.1 o PowerShell 7.
- Node.js 20.19+ o 22.12+ para iniciar el servidor local.
- Microsoft Edge solo si vas a volver a generar los PDFs.
- No hace falta instalar paquetes npm ni disponer de Internet para abrir la aplicación ya preparada.

## Iniciar la aplicación

Abre PowerShell en esta carpeta y ejecuta:

    .\INICIAR_LOCAL.ps1

El script busca Node.js en PATH, comprueba su versión, elige un puerto libre desde 4173 y abre el sitio. El servidor escucha únicamente en 127.0.0.1.

Si Node.js está instalado pero no aparece en PATH, indica su ubicación en cada ejecución:

    .\INICIAR_LOCAL.ps1 -NodePath '<RUTA_A_NODE.EXE>'

También puedes configurarla mediante una variable de entorno:

    $env:DRAWSTEEL_NODE_PATH = '<RUTA_A_NODE.EXE>'
    .\INICIAR_LOCAL.ps1

Para iniciar el servidor sin abrir el navegador:

    .\INICIAR_LOCAL.ps1 -NoBrowser

En ese caso, usa la URL que imprime el script. Si PowerShell bloquea el archivo por la política de ejecución, puedes abrir una sesión temporal con:

    Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
    .\INICIAR_LOCAL.ps1

Ese ajuste afecta solo a la sesión actual; no hace falta cambiar la política permanente del equipo. Ejecuta scripts únicamente desde una copia cuyo origen conozcas.

## Regenerar los PDFs del catálogo

Esta operación requiere Node.js y Microsoft Edge. Por defecto utiliza los datos JSON incluidos en knowledge/monsters y knowledge/malice, guarda los PDFs en pdfs y copia una versión para la app en source/SteelCauldronLocal/public/pdfs.

Si los ejecutables no están en PATH, indica rutas propias, sin editar el script:

    .\source\SteelCauldronLocal\EXPORTAR_PDFS.ps1 -NodePath '<RUTA_A_NODE.EXE>' -EdgePath '<RUTA_A_MSEDGE.EXE>'

También admite variables de entorno: DRAWSTEEL_NODE_PATH, DRAWSTEEL_EDGE_PATH, DRAWSTEEL_MONSTER_DIR, DRAWSTEEL_MALICE_DIR y DRAWSTEEL_PDF_OUTPUT. Para usar datos o una carpeta de salida diferentes, pasa -MonsterDataPath, -MaliceDataPath o -OutputPath.

La ruta de los datos debe apuntar a una carpeta con archivos JSON del catálogo con el esquema de Draw Steel. La exportación reemplaza los PDFs del mismo nombre en la carpeta de salida y en source/SteelCauldronLocal/public/pdfs.

## Qué incluye

- **Monster Manual:** búsqueda, fichas, constructor y herramientas de encuentros.
- **EspacioDM:** seguimiento de héroes, habilidades, encuentros, Malicia, montajes, negociaciones y respiros.
- **Guías y bestiario PDF:** cuatro guías de juego y seis PDFs del catálogo, además del índice.
- **Base JSON:** 413 fichas en knowledge/monsters y 63 bloques en knowledge/malice.
- **Fuentes:** source/SteelCauldronLocal contiene el código del Monster Manual y source/director-v1 la aplicación de EspacioDM.

EspacioDM guarda sus datos en el almacenamiento local de ese navegador. No se sincronizan automáticamente con otros dispositivos.

## Nota de red y privacidad

127.0.0.1 es la dirección de loopback: significa “este mismo equipo”. Al enlazar el servidor a esa dirección, otros dispositivos de la red no pueden conectarse directamente por esa interfaz. Mantén esta dirección para uso personal; no la cambies por 0.0.0.0, no configures reenvío del puerto en el router y no publiques el puerto sin añadir autenticación, limitar qué archivos se sirven y revisar el firewall.

Loopback no protege frente a programas maliciosos que ya se ejecutan en el equipo ni equivale a autenticación. Además, este servidor entrega los archivos del proyecto bajo su carpeta raíz; exponerlo a una red podría permitir descargar código fuente, datos JSON, PDFs y scripts. Si otras personas necesitan el sitio, prepara una publicación que contenga solo los archivos necesarios y usa un servidor con controles de acceso.

## Licencia y fuentes

Monster Manual es un proyecto independiente bajo la DRAW STEEL Creator License y no está afiliado a MCDM Productions, LLC. DRAW STEEL © 2026 MCDM Productions, LLC.

Consulta la licencia vigente de Draw Steel (https://www.mcdmproductions.com/draw-steel-creator-license), el repositorio fuente de Steel Cauldron (https://github.com/erik-meier/monster-library), su catálogo de monstruos (https://steelcauldron.com/monsters) y el proyecto original de EspacioDM en la carpeta drawsteel 1.0.
