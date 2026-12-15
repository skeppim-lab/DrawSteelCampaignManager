# Forja del Director · Draw Steel

Panel local para el Director (DM) de Draw Steel: ficha de cada jugador, vista de habilidades en paralelo, encuentros, montajes, negociaciones y descansos.

## Uso
Abre `index.html` en el navegador, o sirve la carpeta: `python3 -m http.server 8080`.
Los datos se guardan en el navegador (localStorage); usa Exportar/Importar JSON para respaldos.

## Pruebas
`pip install playwright && playwright install chromium` y luego `python3 tests/run_tests.py` (35 pruebas E2E: estados de aguante, tiradas, Malicia, Respiro, biblioteca, importación inválida, XSS, móvil, foco/scroll).

## Funciones
- **Grupo**: ficha completa editable (clase, kit, características, aguante, recuperaciones, recurso heroico, condiciones, habilidades).
- **Habilidades**: columnas por héroe, con filtro por tipo y búsqueda.
- **Encuentro**: rondas, Malicia, monstruos, turnos por bando, aguante y condiciones.
- **Herramientas**: tirada de poder 2d10 con niveles, montaje, negociación, Respiro y notas.
- **Biblioteca**: monstruos propios (nivel, rol, VE, aguante, golpe libre, habilidades), filtro y envío al encuentro. Las plantillas incluidas son ejemplos, no datos oficiales.
- **Encuentro**: lista unificada, valor de encuentro vs presupuesto (aproximado, verifícalo), iniciar/terminar encuentro.
