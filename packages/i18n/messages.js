/** Interface texts: key -> [Spanish, English]. Game terms stay in English inside stat blocks. */
export const messages = {
  // Navigation and legal
  home: ['Inicio', 'Home'], director: ['EspacioDM', 'DM Space'], manual: ['Monstruos', 'Monsters'], resources: ['Guías y PDFs', 'Guides & PDFs'],
  switchLanguage: ['English', 'Español'],
  legalLicense: [
    'Monster Manual · skeppim is an independent product published under the DRAW STEEL Creator License and is not affiliated with MCDM Productions, LLC. DRAW STEEL © 2026 MCDM Productions, LLC.',
    'Monster Manual · skeppim is an independent product published under the DRAW STEEL Creator License and is not affiliated with MCDM Productions, LLC. DRAW STEEL © 2026 MCDM Productions, LLC.'],
  legalLocal: ['Tus datos se guardan solo en este navegador y en este equipo. La aplicación no se conecta a internet.', 'Your data stays in this browser on this computer. The application does not connect to the internet.'],

  // Tabs
  tabBattle: ['Batalla', 'Battle'], tabParty: ['Grupo', 'Party'], tabMonsters: ['Bestiario', 'Bestiary'], tabWorld: ['Mundo', 'World'], tabScenes: ['Escenas', 'Scenes'], tabCampaign: ['Campañas', 'Campaigns'], tabRules: ['Reglas de la casa', 'House rules'],

  // Common actions
  add: ['Añadir', 'Add'], edit: ['Editar', 'Edit'], remove: ['Eliminar', 'Remove'], save: ['Guardar', 'Save'], cancel: ['Cancelar', 'Cancel'], accept: ['Aceptar', 'OK'],
  undo: ['Deshacer', 'Undo'], search: ['Buscar', 'Search'], all: ['Todos', 'All'], name: ['Nombre', 'Name'], notes: ['Notas', 'Notes'], quantity: ['Cantidad', 'Quantity'],
  confirmRemove: ['¿Eliminar «{name}»?', 'Remove “{name}”?'], unnamed: ['Sin nombre', 'Unnamed'], noResults: ['Sin resultados.', 'No results.'],
  showing: ['Mostrando {shown} de {total}', 'Showing {shown} of {total}'],
  increase: ['Aumentar {what}', 'Increase {what}'], decrease: ['Reducir {what}', 'Decrease {what}'],

  // Statistics
  level: ['Nivel', 'Level'], role: ['Rol', 'Role'], organization: ['Organización', 'Organization'], ev: ['VE', 'EV'], stamina: ['Aguante', 'Stamina'], staminaMax: ['Aguante máx.', 'Max Stamina'],
  tempStamina: ['Aguante temporal', 'Temporary Stamina'], speed: ['Velocidad', 'Speed'], stability: ['Estabilidad', 'Stability'], freeStrike: ['Golpe libre', 'Free strike'], size: ['Tamaño', 'Size'],
  recoveries: ['Recuperaciones', 'Recoveries'], recoveriesMax: ['Recuperaciones máx.', 'Max Recoveries'], victories: ['Victorias', 'Victories'], xp: ['XP', 'XP'], renown: ['Renombre', 'Renown'], wealth: ['Riqueza', 'Wealth'],
  might: ['Poder', 'Might'], agility: ['Agilidad', 'Agility'], reason: ['Razón', 'Reason'], intuition: ['Intuición', 'Intuition'], presence: ['Presencia', 'Presence'],
  immunities: ['Inmunidad', 'Immunity'], weaknesses: ['Debilidad', 'Weakness'], movement: ['Movimiento', 'Movement'], withCaptain: ['Con capitán', 'With captain'],
  healthy: ['En forma', 'Healthy'], winded: ['Debilitado (winded)', 'Winded'], dying: ['Muriendo', 'Dying'], dead: ['Muerto', 'Dead'],

  // Battle
  heroes: ['Héroes', 'Heroes'], foes: ['Bando del Director', 'Director’s side'], round: ['Ronda', 'Round'], malice: ['Malicia', 'Malice'], heroTokens: ['Fichas de héroe', 'Hero tokens'],
  difficulty: ['Dificultad', 'Difficulty'], difficultyValue: ['{value} VE · fuerza del grupo {strength}', '{value} EV · party strength {strength}'],
  difficulty_none: ['—', '—'], difficulty_trivial: ['Trivial', 'Trivial'], difficulty_easy: ['Fácil', 'Easy'], difficulty_standard: ['Estándar', 'Standard'], difficulty_moderate: ['Moderada', 'Moderate'], difficulty_hard: ['Difícil', 'Hard'], difficulty_extreme: ['Extrema', 'Extreme'],
  startBattle: ['Empezar batalla', 'Start battle'], nextRound: ['Siguiente ronda', 'Next round'], endBattle: ['Terminar batalla', 'End battle'],
  startHint: ['Al empezar: Malicia = media de victorias + héroes vivos + 1, y cada héroe recibe su recurso heroico igual a sus victorias.', 'On start: Malice = average Victories + living heroes + 1, and each hero gains Heroic Resource equal to their Victories.'],
  endBattleHelp: ['Se retiran las criaturas y se reinician Malicia, recurso heroico y Aguante temporal.', 'Creatures are removed; Malice, Heroic Resource and temporary Stamina are reset.'],
  victoriesEarned: ['Victorias ganadas por héroe', 'Victories earned per hero'], clearConditions: ['Quitar condiciones a los héroes', 'Clear conditions on heroes'],
  rollInitiative: ['¿Quién empieza? (d10)', 'Who goes first? (d10)'], initiativeResult_heroes: ['Los jugadores deciden quién empieza', 'The players decide who goes first'], initiativeResult_director: ['El Director decide quién empieza', 'The Director decides who goes first'],
  markActed: ['Marcar turno', 'Mark turn'], acted: ['Ya actuó', 'Acted'], damage: ['Daño', 'Damage'], heal: ['Curar', 'Heal'], temp: ['Temporal', 'Temp'], amountFor: ['Cantidad para {name}', 'Amount for {name}'],
  spendRecovery: ['Gastar recuperación (+{value})', 'Spend Recovery (+{value})'], minionsLeft: ['{alive} de {total} esbirros', '{alive} of {total} minions'], statBlock: ['Ficha completa', 'Stat block'],
  spend: ['Gastar {cost}', 'Spend {cost}'], maliceFeatures: ['Rasgos de Malicia disponibles', 'Available Malice features'],
  emptyHeroes: ['Añade héroes en la pestaña Grupo.', 'Add heroes in the Party tab.'], emptyFoes: ['Añade monstruos desde el Bestiario.', 'Add monsters from the Bestiary.'], goToParty: ['Ir a Grupo', 'Go to Party'], goToMonsters: ['Abrir Bestiario', 'Open Bestiary'],

  // Party
  addHero: ['Añadir héroe', 'Add hero'], player: ['Jugador (usa un alias)', 'Player (use an alias)'], className: ['Clase', 'Class'], ancestry: ['Ascendencia', 'Ancestry'], kit: ['Kit', 'Kit'],
  skills: ['Habilidades (skills)', 'Skills'], languages: ['Idiomas', 'Languages'], abilities: ['Capacidades', 'Abilities'], addAbility: ['Añadir capacidad', 'Add ability'],
  abilityType: ['Tipo', 'Type'], cost: ['Coste', 'Cost'], effect: ['Efecto', 'Effect'], sheets: ['Fichas', 'Sheets'], compare: ['Comparar capacidades', 'Compare abilities'], details: ['Más datos', 'More details'],
  emptyParty: ['Todavía no hay héroes. Añade el primero para empezar.', 'There are no heroes yet. Add the first one to begin.'],
  respite: ['Respiro', 'Respite'], respiteHelp: ['Cada héroe vivo recupera todo su Aguante y sus recuperaciones, y sus victorias se convierten en XP.', 'Every living hero regains all Stamina and Recoveries, and Victories become XP.'],

  // Retainers
  retainer: ['Retainer', 'Retainer'], addRetainer: ['Añadir retainer', 'Add retainer'], addRetainerNamed: ['Añadir a {name}', 'Add {name}'], mentor: ['Mentor', 'Mentor'],
  retainerHelp: ['Un aliado que lucha junto a un héroe, su mentor, y sube de nivel con él. Cada héroe puede llevar uno.', 'An ally who fights beside one hero, their mentor, and gains levels with them. Each hero can bring one.'],
  retainerTurn: ['Actúa dentro del turno de su mentor, y su jugador lo controla. Cuenta como un héroe más para la dificultad.', 'Acts within their mentor’s turn, controlled by the same player. Counts as one more hero for the difficulty.'],
  retainerAdded: ['{name} acompaña ahora a {mentor}.', '{name} now fights beside {mentor}.'], noMentor: ['Añade antes un héroe sin retainer.', 'First add a hero without a retainer.'], dismissRetainer: ['Despedir', 'Dismiss'],
  characteristicIncrease_one: ['Nivel {level}: sube 1 una característica a elegir (máximo {maximum}).', 'Level {level}: increase one characteristic of your choice by 1 (maximum {maximum}).'], characteristicIncrease_all: ['Nivel {level}: suben 1 todas las características (máximo {maximum}).', 'Level {level}: increase every characteristic by 1 (maximum {maximum}).'],
  advancement: ['Capacidades por nivel', 'Advancement abilities'], advancementHelp: ['En los niveles 4, 7 y 10 elige una: la propia del retainer o la de su rol.', 'At levels 4, 7 and 10 choose one: the retainer’s own or that of their role.'],

  // Bestiary
  searchMonsters: ['Nombre o palabra clave', 'Name or keyword'], addToBattle: ['A la batalla', 'Add to battle'], addedToBattle: ['{name} ×{count} añadido a la batalla.', '{name} ×{count} added to the battle.'],
  minionQuantity: ['Número de esbirros (se compran de 4 en 4)', 'Number of minions (bought in fours)'], source_official: ['Catálogo', 'Catalogue'], source_manual: ['Creados en Monstruos', 'Built in Monsters'], source_custom: ['Creados aquí', 'Built here'], source: ['Origen', 'Source'],
  createMonster: ['Crear monstruo', 'Create monster'], editMonster: ['Editar monstruo', 'Edit monster'], bestiaryError: ['No se pudo cargar el bestiario: {reason}', 'The bestiary could not be loaded: {reason}'], loading: ['Cargando…', 'Loading…'],
  evForFour: ['{ev} por 4 esbirros', '{ev} for 4 minions'],

  // World
  worldIntro: ['Lugares, personajes, facciones, misiones y sucesos de tu campaña.', 'Places, characters, factions, quests and events of your campaign.'], addEntry: ['Añadir entrada', 'Add entry'], editEntry: ['Editar entrada', 'Edit entry'], entryType: ['Tipo', 'Type'], status: ['Estado', 'Status'],
  type_place: ['Lugar', 'Place'], type_npc: ['Personaje', 'NPC'], type_faction: ['Facción', 'Faction'], type_quest: ['Misión', 'Quest'], type_event: ['Suceso', 'Event'],
  status_planned: ['Preparado', 'Planned'], status_active: ['En juego', 'Active'], status_resolved: ['Resuelto', 'Resolved'],
  description: ['Descripción', 'Description'], secrets: ['Secretos del Director', 'Director’s secrets'], linkedMonsters: ['Monstruos vinculados', 'Linked monsters'], linkMonster: ['Vincular monstruo', 'Link monster'], prepareBattle: ['Llevar monstruos a la batalla', 'Send monsters to battle'], emptyWorld: ['Tu mundo está vacío. Añade el primer lugar o personaje.', 'Your world is empty. Add the first place or character.'],

  // Scenes
  powerRoll: ['Tirada de poder', 'Power roll'], modifier: ['Modificador', 'Modifier'], edges: ['Edges (ventajas)', 'Edges'], banes: ['Banes (desventajas)', 'Banes'], roll: ['Tirar 2d10', 'Roll 2d10'],
  tierResult: ['Nivel {tier}', 'Tier {tier}'], naturalHigh: ['19 o 20 natural', 'Natural 19 or 20'], rollDetail: ['{a} + {b} en los dados', '{a} + {b} on the dice'],
  montage: ['Montaje', 'Montage test'], successes: ['Éxitos', 'Successes'], failures: ['Fallos', 'Failures'], limit: ['límite {limit}', 'limit {limit}'], reset: ['Reiniciar', 'Reset'], awardVictories: ['Dar {count} victoria(s) a cada héroe', 'Award {count} Victory(ies) to each hero'],
  'montage_in-progress': ['En curso', 'In progress'], 'montage_total-success': ['Éxito total', 'Total success'], 'montage_partial-success': ['Éxito parcial', 'Partial success'], 'montage_total-failure': ['Fracaso total', 'Total failure'],
  negotiation: ['Negociación', 'Negotiation'], attitude: ['Actitud inicial', 'Starting attitude'], interest: ['Interés', 'Interest'], patience: ['Paciencia', 'Patience'], motivations: ['Motivaciones', 'Motivations'], pitfalls: ['Escollos (pitfalls)', 'Pitfalls'],
  attitude_hostile: ['Hostil', 'Hostile'], attitude_suspicious: ['Suspicaz', 'Suspicious'], attitude_neutral: ['Neutral', 'Neutral'], attitude_open: ['Abierta', 'Open'], attitude_friendly: ['Amistosa', 'Friendly'], attitude_trusting: ['Confiada', 'Trusting'],
  argument: ['Argumento', 'Argument'], argument_motivation: ['Apela a una motivación', 'Appeals to a motivation'], argument_plain: ['Sin motivación', 'No motivation'], argument_repeated: ['Motivación ya usada', 'Motivation already used'], argument_pitfall: ['Toca un escollo', 'Hits a pitfall'],
  tier: ['Resultado', 'Result'], natural1920: ['19–20 natural', 'Natural 19–20'], applyArgument: ['Aplicar argumento', 'Apply argument'], finalOffer: ['Oferta final', 'Final offer'], currentOffer: ['Oferta actual', 'Current offer'],
  'offer_no-and': ['«No, y además…»', '“No, and…”'], offer_no: ['«No.»', '“No.”'], 'offer_no-but': ['«No, pero…»', '“No, but…”'], 'offer_yes-but': ['«Sí, pero…»', '“Yes, but…”'], offer_yes: ['«Sí.»', '“Yes.”'], 'offer_yes-and': ['«Sí, y además…»', '“Yes, and…”'],

  // House rules
  rulesIntro: ['Acuerdos propios de tu mesa. Son un recordatorio: no cambian los cálculos de la aplicación.', 'Agreements of your table. They are a reminder: they do not change the calculations of the application.'], emptyRules: ['No hay reglas de la casa. Se aplican las publicadas.', 'There are no house rules. The published ones apply.'],
  addRule: ['Añadir regla', 'Add rule'], editRule: ['Editar regla', 'Edit rule'], ruleTitle: ['Título', 'Title'], ruleText: ['Regla', 'Rule'], ruleActive: ['En uso', 'In use'], ruleOn: ['En uso', 'In use'], ruleOff: ['Sin usar', 'Not in use'], turnOn: ['Usar', 'Use'], turnOff: ['Dejar de usar', 'Stop using'],

  // Player screen
  playerScreen: ['Pantalla de jugadores', 'Player screen'], openPlayerScreen: ['Abrir pantalla de jugadores', 'Open player screen'],
  playerScreenHelp: ['Abre otra ventana para el monitor que ven los jugadores. Muestra los héroes, los enemigos de la batalla en curso y lo que marques para compartir. Nunca muestra secretos, notas, negociaciones ni fichas de monstruos.', 'Opens another window for the monitor the players see. It shows the heroes, the enemies of the battle in progress and what you choose to share. It never shows secrets, notes, negotiations or monster stat blocks.'],
  showExactStamina: ['Mostrar el Aguante exacto de los enemigos', 'Show the exact Stamina of enemies'], showMalice: ['Mostrar la Malicia', 'Show Malice'],
  playerScreenWaiting: ['Abre EspacioDM en este navegador para empezar.', 'Open DM Space in this browser to begin.'], playerScreenBlocked: ['El navegador bloqueó la ventana. Permite las ventanas emergentes para 127.0.0.1.', 'The browser blocked the window. Allow pop-ups for 127.0.0.1.'],
  enemies: ['Enemigos', 'Enemies'], knownWorld: ['Lo que sabéis', 'What you know'], minionsAlive: ['Esbirros en pie: {count}', 'Minions standing: {count}'],
  hideFromPlayers: ['Ocultar a los jugadores', 'Hide from players'], hiddenFromPlayers: ['Oculto a los jugadores', 'Hidden from players'], showToPlayers: ['Mostrar a los jugadores', 'Show to players'], stopSharing: ['Dejar de mostrar', 'Stop showing'], sharedWithPlayers: ['Visible para los jugadores', 'Visible to players'],
  shareEntry: ['Mostrar nombre y descripción a los jugadores', 'Show name and description to players'],

  // Campaigns
  campaigns: ['Tus campañas', 'Your campaigns'], newCampaign: ['Nueva campaña', 'New campaign'], create: ['Crear', 'Create'], open: ['Abrir', 'Open'], openNow: ['Abierta', 'Open'], duplicate: ['Duplicar', 'Duplicate'], copyOf: ['{name} (copia)', '{name} (copy)'], unnamedCampaign: ['Campaña sin nombre', 'Unnamed campaign'],
  heroCount: ['Héroes: {count}', 'Heroes: {count}'], deleteCampaign: ['Borrar', 'Delete'], confirmDeleteCampaign: ['¿Borrar «{name}»?', 'Delete “{name}”?'], deleteCampaignHelp: ['No se puede deshacer. Exporta una copia antes si quieres conservarla.', 'This cannot be undone. Export a copy first if you want to keep it.'],
  unreadableCampaign: ['Campaña que no se puede abrir', 'Campaign that cannot be opened'], campaignProblem_damaged: ['Los datos están dañados. Guarda una copia antes de borrarla.', 'The data is damaged. Save a copy before deleting it.'], campaignProblem_newer: ['Se creó con una versión más nueva de la aplicación.', 'It was created with a newer version of the application.'], saveCopy: ['Guardar copia', 'Save copy'],
  campaignName: ['Nombre de la campaña', 'Campaign name'], campaignNotes: ['Notas de campaña', 'Campaign notes'], backup: ['Copia de seguridad', 'Backup'],
  backupHelp: ['Borrar los datos del navegador borra todas las campañas. Exporta la campaña abierta después de cada sesión. El archivo no está cifrado: contiene notas y nombres tal como los escribiste.', 'Clearing browser data deletes every campaign. Export the open campaign after each session. The file is not encrypted: it contains notes and names exactly as you wrote them.'],
  exportCampaign: ['Exportar campaña', 'Export campaign'], importCampaign: ['Importar campaña', 'Import campaign'], imported: ['Campaña importada y abierta. Las demás siguen en la lista.', 'Campaign imported and opened. The others are still in the list.'],
  privacy: ['Privacidad', 'Privacy'], privacyHelp: ['Usa alias en lugar de nombres reales, sobre todo si juegan menores. Cualquier persona que use esta cuenta de Windows puede leer los datos.', 'Use aliases instead of real names, especially if minors play. Anyone using this Windows account can read the data.'],
  eraseAll: ['Borrar todos los datos', 'Erase all data'], eraseConfirm: ['Se borrarán de este navegador todas las campañas, los monstruos y encuentros creados y las preferencias. No se puede deshacer.', 'Every campaign, the monsters and encounters you built, and your preferences will be erased from this browser. This cannot be undone.'], erased: ['Todos los datos locales se han borrado.', 'All local data has been erased.'],
  dataVersions: ['Formato de campaña {campaign} · Bestiario {bestiary}', 'Campaign format {campaign} · Bestiary {bestiary}'],

  // Notices and errors
  migrated: ['Tu campaña anterior se ha actualizado al formato nuevo. El original se conserva hasta que borres los datos.', 'Your previous campaign was upgraded to the new format. The original is kept until you erase the data.'],
  recovered: ['La última campaña no se pudo leer. Sigue en la lista de campañas, sin cambios.', 'The last campaign could not be read. It is still in the list of campaigns, unchanged.'],
  newerData: ['La última campaña pertenece a una versión más nueva de la aplicación. Sigue en la lista, sin cambios.', 'The last campaign belongs to a newer version of the application. It is still in the list, unchanged.'],
  saveFailed: ['No se pudo guardar en el navegador. Exporta la campaña ahora para no perder cambios.', 'The browser could not save. Export the campaign now to avoid losing changes.'],
  otherTab: ['La campaña cambió en otra pestaña y se ha recargado.', 'The campaign changed in another tab and was reloaded.'],
  'error_too-large': ['El archivo supera 5 MB.', 'The file is larger than 5 MB.'], 'error_not-json': ['El archivo no es un JSON válido.', 'The file is not valid JSON.'], 'error_not-a-campaign': ['El archivo no es una campaña de Draw Steel.', 'The file is not a Draw Steel campaign.'],
  'error_newer-version': ['El archivo se creó con una versión más nueva de la aplicación.', 'The file was created with a newer version of the application.'], error_invalid: ['La campaña contiene datos no válidos y no se ha importado: {detail}', 'The campaign contains invalid data and was not imported: {detail}'],

  // Resources page
  resourcesTitle: ['Guías y bestiario', 'Guides & Bestiary'], resourcesIntro: ['Material de consulta para la mesa. Los PDF se abren desde este equipo.', 'Reference material for the table. PDFs open from this computer.'],
  pdfNoticeTitle: ['Aviso sobre la autoría de los PDF', 'Notice about PDF authorship'],
  pdfNotice: ['Los PDF de esta carpeta no son obra del responsable de esta aplicación: se obtuvieron de internet. Los derechos pertenecen a sus autores y titulares. Se conservan solo para consulta personal en este equipo; no los redistribuyas. Si eres titular de derechos y quieres que se retire un archivo, se retirará.', 'The PDFs in this folder were not written by the maintainer of this application: they were obtained from the internet. Rights belong to their authors and owners. They are kept for personal reference on this computer only; do not redistribute them. If you own the rights and want a file removed, it will be removed.'],
  guides: ['Guías', 'Guides'], catalogue: ['Catálogo de monstruos', 'Monster catalogue'], openPdf: ['Abrir PDF', 'Open PDF'],
  guidePlay: ['Cómo jugar', 'How to play'], guideDirector: ['Guía para el Director', 'Director’s guide'], guideHeroes: ['Héroes, ascendencias y clases', 'Heroes, ancestries and classes'], guideMonsters: ['Monstruos y adversarios', 'Monsters and adversaries'],
  catalogueIndex: ['Índice alfabético', 'Alphabetical index'], catalogueLevels: ['Niveles', 'Levels'], catalogueMalice: ['Bloques de Malicia', 'Malice blocks'],
  sources: ['Fuentes', 'Sources'],
}
