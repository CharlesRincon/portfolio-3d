// All the text of the portfolio, separate from the 3D scene.
// Projects mirror D:\Web\sebastian-portfolio\src\data\projects.js (the main 2D portfolio): update both together.
import bookingPlatform from './assets/images/BookingPlatform.jpg';
import coralium from './assets/images/Coralium.jpg';
import crowdFighter from './assets/images/CrowdFighter.jpg';
import mushroomMania from './assets/images/MushroomMania.jpg';
import portrait from './assets/images/PortraitPhoto.jpg';
import sismos3d from './assets/images/Sismos3D.jpg';
import zombieHospital from './assets/images/ZombieHospital.jpg';

export type Lang = 'en' | 'es';
export type Text = Record<Lang, string>;

export type Project = {
  title: string;
  category: Text;
  meta: Text;
  description: Text;
  image: string;
  alt: Text;
  link: string;
  linkLabel: Text;
};

export const CLASSIC_URL = 'https://charlesrincon.github.io/Sebastian-Portfolio/';
export const EMAIL = 'sebastianrn646@gmail.com';

export const links = [
  { label: 'GitHub', href: 'https://github.com/CharlesRincon' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/juan-sebastian-rincón-claros-a30186277/' },
  { label: 'itch.io', href: 'https://charlesrincon.itch.io' },
];

export const ui = {
  classic: { en: 'Classic version', es: 'Versión clásica' },
  hint: { en: 'Drag to look around · pick an object', es: 'Arrastra para mirar · elige un objeto' },
  close: { en: 'Back to the desk', es: 'Volver al escritorio' },
  loading: { en: 'Setting up the desk…', es: 'Preparando el escritorio…' },
  noWebgl: {
    en: 'Your browser can’t show the 3D desk. The classic version has everything:',
    es: 'Tu navegador no puede mostrar el escritorio 3D. La versión clásica tiene todo:',
  },
  objects: { en: 'Objects on the desk', es: 'Objetos del escritorio' },
} satisfies Record<string, Text>;

export const about = {
  name: 'Sebastian Rincón',
  portrait,
  headline: { en: 'I build games, apps and websites, end to end.', es: 'Hago juegos, apps y sitios web, de principio a fin.' },
  bio: {
    en: "Hi, I'm Sebastian, a 23-year-old multimedia engineer from Colombia. I don't stick to one kind of project: I program gameplay in Unity and C#, ship mobile and web apps with React Native and Supabase, and build interactive sites with React and three.js.",
    es: 'Hola, soy Sebastian, ingeniero multimedia de 23 años, de Colombia. No me quedo en un solo tipo de proyecto: programo gameplay en Unity y C#, publico apps móviles y web con React Native y Supabase, y construyo sitios interactivos con React y three.js.',
  },
  stack: ['Unity', 'C#', 'Photon Fusion', 'Vuforia', 'React', 'React Native', 'three.js', 'TypeScript', 'Supabase'],
};

export const games: Project[] = [
  {
    title: 'MushroomMania',
    category: { en: '2D platformer', es: 'Plataformas 2D' },
    meta: { en: '2026 · Unity, C#, WebGL', es: '2026 · Unity, C#, WebGL' },
    description: {
      en: 'A platformer I made with a friend. They drew everything; I wrote all the code. You run, fight up close, unlock a double jump, and can pull up a map mid-level.',
      es: 'Un juego de plataformas que hice con una compañera. Ella dibujó todo; yo escribí todo el código. Corres, peleas cuerpo a cuerpo, desbloqueas un doble salto y puedes abrir un mapa en mitad del nivel.',
    },
    image: mushroomMania,
    alt: {
      en: 'MushroomMania gameplay: a squirrel on floating grass platforms in a forest',
      es: 'MushroomMania: una ardilla sobre plataformas de césped flotantes en un bosque',
    },
    link: 'https://charlesrincon.itch.io/mushroommania',
    linkLabel: { en: 'Play it in your browser', es: 'Juégalo en el navegador' },
  },
  {
    title: 'CrowdFighter',
    category: { en: "Beat 'em up", es: "Beat 'em up" },
    meta: { en: '2026 · Unity, C#', es: '2026 · Unity, C#' },
    description: {
      en: 'Pixel-art brawling in back alleys. I built the combat, enemy AI and health system, and spent most of my time making hits land and read clearly.',
      es: 'Peleas en pixel art por callejones. Hice el combate, la IA de los enemigos y el sistema de vida, y dediqué la mayor parte del tiempo a que cada golpe se sienta y se entienda.',
    },
    image: crowdFighter,
    alt: {
      en: 'CrowdFighter gameplay: a pixel-art cat fighting rats in an alley',
      es: 'CrowdFighter: un gato en pixel art peleando contra ratas en un callejón',
    },
    link: 'https://charlesrincon.itch.io/crowdfighter',
    linkLabel: { en: 'Play on itch.io', es: 'Jugar en itch.io' },
  },
  {
    title: 'Zombie Hospital',
    category: { en: 'FPS / survival horror', es: 'FPS / survival horror' },
    meta: { en: '2026 · Unity, C#', es: '2026 · Unity, C#' },
    description: {
      en: 'A first-person shooter set in an abandoned hospital. Limited ammo, zombie AI, objectives to work through, and lighting tuned to keep you uneasy.',
      es: 'Un shooter en primera persona en un hospital abandonado. Munición limitada, IA de zombis, objetivos por cumplir e iluminación pensada para mantenerte inquieto.',
    },
    image: zombieHospital,
    alt: {
      en: 'Zombie Hospital gameplay: a zombie in a dark hospital corridor',
      es: 'Zombie Hospital: un zombi en un pasillo oscuro de hospital',
    },
    link: 'https://charlesrincon.itch.io/zombie-hospital',
    linkLabel: { en: 'Play on itch.io', es: 'Jugar en itch.io' },
  },
];

export const now: Project = {
  title: 'Coralium',
  category: { en: "What I'm working on now", es: 'En lo que trabajo ahora' },
  meta: { en: '2.5D adventure · Tamarillo Games · Unity, C#', es: 'Aventura 2.5D · Tamarillo Games · Unity, C#' },
  description: {
    en: "An underwater game coming to Steam. You play a small coral polyp that brings reefs back to life and picks up abilities from other fish. I'm one of the programmers on the team.",
    es: 'Un juego submarino que llegará a Steam. Eres un pequeño pólipo de coral que devuelve la vida a los arrecifes y obtiene habilidades de otros peces. Soy uno de los programadores del equipo.',
  },
  image: coralium,
  alt: {
    en: 'Coralium gameplay: a small coral polyp on an underwater reef',
    es: 'Coralium: un pequeño pólipo de coral sobre un arrecife submarino',
  },
  link: 'https://store.steampowered.com/app/2896770/Coralium/',
  linkLabel: { en: 'Wishlist on Steam', es: 'Añádelo a tu lista en Steam' },
};

export const booking: Project = {
  title: 'Booking Platform',
  category: { en: 'Web & mobile app', es: 'App web y móvil' },
  meta: { en: '2026 · React Native, Expo, TypeScript, Supabase', es: '2026 · React Native, Expo, TypeScript, Supabase' },
  description: {
    en: 'An appointment app for barbershops, salons and clinics. One codebase runs on Android, iOS and the web. Each business sets its own branding, services and hours without touching code, and Postgres row-level security keeps their data apart.',
    es: 'Una app de citas para barberías, salones y consultorios. Un solo código funciona en Android, iOS y web. Cada negocio configura su marca, servicios y horarios sin tocar código, y la seguridad por filas de Postgres mantiene sus datos separados.',
  },
  image: bookingPlatform,
  alt: {
    en: 'Booking Platform: a demo barbershop page with services and opening hours',
    es: 'Plataforma de reservas: página de una barbería de demostración con servicios y horarios',
  },
  link: 'https://reservas-demo.expo.app',
  linkLabel: { en: 'Try the live demo', es: 'Probar la demo' },
};

export const sismos: Project = {
  title: 'Sismos 3D',
  category: { en: 'Interactive web', es: 'Web interactiva' },
  meta: { en: '2026 · three.js, TypeScript, GLSL', es: '2026 · three.js, TypeScript, GLSL' },
  description: {
    en: "A 3D globe of the world's earthquakes, fed live by the USGS. Markers are sized and colored by magnitude, ripples run in a GPU shader, and a timeline replays the whole period in 20 seconds, smooth even with 10,000 quakes.",
    es: 'Un globo 3D con los sismos del mundo, alimentado en vivo por el USGS. Los marcadores cambian de tamaño y color según la magnitud, las ondas corren en un shader de GPU y una línea de tiempo reproduce todo el periodo en 20 segundos, fluida incluso con 10 000 sismos.',
  },
  image: sismos3d,
  alt: {
    en: 'Sismos 3D: a dark globe with earthquake markers, filters and a list of the strongest quakes',
    es: 'Sismos 3D: un globo oscuro con marcadores de sismos, filtros y la lista de los más fuertes',
  },
  link: 'https://charlesrincon.github.io/sismos-3d/',
  linkLabel: { en: 'Open the live globe', es: 'Abrir el globo en vivo' },
};

export type SpotId = 'about' | 'games' | 'now' | 'booking' | 'sismos' | 'contact';

/** Label shown on each desk object, in the order the keyboard reaches them. */
export const spots: Record<SpotId, Text> = {
  about: { en: 'About me', es: 'Sobre mí' },
  games: { en: 'Games', es: 'Juegos' },
  booking: { en: 'Booking Platform', es: 'Plataforma de reservas' },
  sismos: { en: 'Sismos 3D', es: 'Sismos 3D' },
  now: { en: 'Now: Coralium', es: 'Ahora: Coralium' },
  contact: { en: 'Contact', es: 'Contacto' },
};

export const contact = {
  title: { en: 'Got a project in mind?', es: '¿Tienes un proyecto en mente?' },
  body: {
    en: 'A game, an app or a website. Tell me about it.',
    es: 'Un juego, una app o un sitio web. Cuéntame.',
  },
};
