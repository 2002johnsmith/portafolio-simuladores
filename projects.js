const image = (folder, file, label) => ({ kind: 'image', src: `./assets/${folder}/${file}.png`, label });
const video = (folder, file, label, poster) => ({ kind: 'video', src: `./assets/${folder}/${file}.mp4`, label, poster });
const repo = (path) => ({ label: 'Ver código en GitHub', url: `https://github.com/${path}` });

const airImage = (file, label) => image('air-domain', file, label);
const airCover = airImage('caratula', 'Carátula panorámica de AIR DOMAIN con un dron sobre una ciudad nocturna');
const airFlight = (file, label, detail) => ({
  ...video('air-domain', file, label, `./assets/air-domain/${file}.jpg`),
  detail,
});
const airExhibit = (file, label, detail, specs) => ({
  ...airImage(file, label),
  thumb: `./assets/air-domain/${file}-mini.jpg`,
  detail,
  specs,
});
const airGroups = [
  { id: 'drones', label: 'Drones', items: [
    airExhibit('air-scout', 'Air Scout', 'Dron ligero y autoestabilizado para explorar los escenarios del simulador.', [['Velocidad', '72 km/h'], ['Peso', '0,25 kg'], ['Cámara', 'RGB Full HD']]),
    airExhibit('air-sentinel', 'Air Sentinel', 'Modelo autoestabilizado con cámara térmica dentro de la simulación.', [['Velocidad', '45 km/h'], ['Peso', '3 kg'], ['Cámara', 'RGB + térmica']]),
    airExhibit('air-pursuit', 'Air Pursuit', 'Modelo autoestabilizado con visión nocturna dentro de la simulación.', [['Velocidad', '58 km/h'], ['Peso', '0,8 kg'], ['Cámara', 'RGB Full HD']]),
    airExhibit('air-fpv', 'Air FPV', 'Dron con modos de vuelo Angle, Acro y 3D.', [['Velocidad', '120 km/h'], ['Peso', '0,35 kg'], ['Cámara', 'FPV HD']]),
  ] },
  { id: 'mapas', label: 'Mapas', items: [
    airExhibit('mapa-paso-nevado', 'Paso Nevado', 'Vista de selección de un mapa de montaña, con puentes y un valle cubierto de nieve.'),
    airExhibit('mapa-ciudad-moderna', 'Ciudad Moderna', 'Vista de selección del mapa urbano con edificios en altura.'),
    airExhibit('mapa-sigue-la-linea-3', 'Sigue la línea 3', 'Vista de selección de un escenario costero junto al acantilado.'),
  ] },
  { id: 'vuelos', label: 'Vuelos', items: [
    airFlight('vuelo-circuito', 'Circuito de obstáculos', 'Vuelo entre estructuras, aros y puntos de paso.'),
    airFlight('vuelo-urbano', 'Recorrido urbano', 'Vuelo por avenidas y áreas verdes al atardecer.'),
    airFlight('vuelo-guiado', 'Tutorial de vuelo', 'Primeras maniobras del dron con instrucciones en pantalla.'),
    airFlight('vuelo-demostracion', 'Práctica de vuelo', 'Recorrido por un circuito de práctica con marcadores luminosos.'),
  ] },
  { id: 'interfaz', label: 'Interfaz', items: [
    airImage('menu', 'Menú principal'),
    airImage('modo-tutorial', 'Tutorial de vuelo'),
    airImage('configuraciones', 'Selección de configuración'),
    airImage('autoestabilizado', 'Ajustes del dron autoestabilizado'),
    airImage('fpv-3d', 'Ajustes de FPV 3D'),
    airImage('estadisticas-clima', 'Estadísticas del modo Clima'),
    airImage('volumen', 'Ajustes de audio'),
    airImage('idiomas', 'Selección de idioma'),
    airImage('creditos', 'Créditos del simulador'),
  ] },
];

const projects = [
  {
    id: 'art-of-the-soul', title: 'Art of the Soul', category: 'videojuegos', context: 'Game Jam 2025',
    role: 'Programación', description: 'Videojuego en pixel art realizado en equipo para una game jam.',
    tools: ['Unity'],
    media: [
      image('art-of-the-soul', 'menu', 'Menú principal de Art of the Soul'),
      image('art-of-the-soul', 'gameplay', 'Partida de Art of the Soul'),
      video('art-of-the-soul', 'gameplay', 'Video de juego', './assets/art-of-the-soul/gameplay.png'),
    ],
    links: [{ label: 'Ver en itch.io', url: 'https://123john123.itch.io/art-of-the-soul' }, repo('OscarST96/GameJam2025')],
  },
  {
    id: 'el-ultimo-golpe', title: 'El Último Golpe', category: 'videojuegos', context: 'Videojuego en equipo',
    role: 'Programación, modelado y diseño',
    description: 'Videojuego en primera persona. Programé la bomba con físicas y trabajé en el personaje con DOTween, además de participar en modelado y diseño.',
    tools: ['Unity', 'C#', 'DOTween'],
    media: [
      image('el-ultimo-golpe', 'presentacion', 'Pantalla de presentación'),
      image('el-ultimo-golpe', 'menu', 'Menú principal'),
      image('el-ultimo-golpe', 'gameplay', 'Partida en el escenario urbano'),
      image('el-ultimo-golpe', 'explosion', 'Efecto de explosión dentro del juego'),
      image('el-ultimo-golpe', 'derrota', 'Pantalla de derrota'),
      video('el-ultimo-golpe', 'gameplay', 'Video de juego', './assets/el-ultimo-golpe/gameplay.png'),
    ],
    links: [{ label: 'Ver en itch.io', url: 'https://hatchimba.itch.io/el-ultimo-golpe' }, repo('Chacashi/El-ultimo-Golpe-Oficial')],
  },
  {
    id: 'shaders-graficos', title: 'Shaders Gráficos Unity', category: 'programacion', context: 'Curso de Gráficos',
    role: 'Desarrollo de shaders', description: 'Escenario urbano estilizado que reúne shaders que desarrollé por código y con Shader Graph.',
    tools: ['Unity', 'Shader Graph'],
    media: [image('shaders-graficos', 'escenario-shaders', 'Escenario urbano con shaders en el editor de Unity')],
    links: [repo('2002johnsmith/SHADERS_GRAFICOS_UNITY')],
  },
  {
    id: 'mateo-sobre-ruedas', title: 'Mateo sobre Ruedas', category: 'videojuegos', context: 'Videojuego de concientización',
    role: 'Diseño y programación', description: 'Juego de concientización con estética pixel art, protagonizado por Mateo.',
    tools: ['Unity'],
    media: [image('mateo-sobre-ruedas', 'menu-principal', 'Menú principal con Mateo en silla de ruedas')],
    links: [repo('Chacashi/MateoSobreRuedas')],
  },
  {
    id: 'dibujo-digital', title: 'Nubbly', category: 'arte', context: 'Curso de Dibujo Digital',
    role: 'Diseño de personaje y escenario', description: 'Lámina de personaje con cuatro vistas, paleta e historia, acompañada por una ilustración de su galería.',
    tools: [],
    media: [
      image('dibujo-digital', 'nubbly-character-sheet', 'Lámina de Nubbly con sus vistas, historia y paleta'),
      image('dibujo-digital', 'gallery-scene', 'Escenario de la galería con Nubbly al fondo'),
    ],
    links: [],
  },
  {
    id: 'animacion-avanzada', title: 'Animación Avanzada', category: 'arte', context: 'Curso de Animación Avanzada',
    description: 'Cuatro ejercicios del curso de Animación Avanzada.',
    showMediaChoices: true,
    tools: [],
    media: [
      video('animacion-avanzada', 'animacion-01', 'Ejercicio final 1', './assets/animacion-avanzada/animacion-01.jpg'),
      video('animacion-avanzada', 'animacion-02', 'Ejercicio final 2', './assets/animacion-avanzada/animacion-02.jpg'),
      video('animacion-avanzada', 'animacion-03', 'Ejercicio final 3', './assets/animacion-avanzada/animacion-03.jpg'),
      video('animacion-avanzada', 'animacion-04', 'Ejercicio final 4', './assets/animacion-avanzada/animacion-04.jpg'),
    ],
    links: [],
  },
  {
    id: 'soldado-espacial', title: 'Soldado Espacial', category: 'videojuegos', context: 'Curso de Construct',
    description: 'Videojuego realizado para el curso de Construct. Su demostración está disponible en YouTube.',
    tools: ['Construct'],
    media: [{ kind: 'youtube', id: 'h2Gr_dP8ebc', label: 'Demostración de Soldado Espacial' }],
    links: [{ label: 'Ver video en YouTube', url: 'https://www.youtube.com/watch?v=h2Gr_dP8ebc' }],
  },
  {
    id: 'escape-del-instituto', title: 'Escape del Instituto Maldito', category: 'videojuegos', context: 'Videojuego en equipo',
    role: 'Arte y diseño', description: 'Proyecto colaborativo de videojuego en Unity. Mi participación se centró en el arte y el diseño.',
    tools: ['Unity'],
    media: [],
    links: [repo('IsmaelGutierrez91/ElIncidenteDelInstituto')],
  },
  {
    id: 'ia-animals', title: 'IA Animals', category: 'programacion', context: 'Inteligencia artificial · V ciclo',
    role: 'Programación de IA', description: 'Proyecto centrado en programar el comportamiento de animales mediante inteligencia artificial.',
    tools: ['Unity', 'C#'],
    media: [],
    links: [repo('2002johnsmith/IAcurso5ciclo')],
  },
];
