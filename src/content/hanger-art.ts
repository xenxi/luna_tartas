import nube from '../assets/constellation/perchas/nube.webp';
import osito from '../assets/constellation/perchas/osito.webp';
import conejo from '../assets/constellation/perchas/conejo.webp';
import arcoiris from '../assets/constellation/perchas/arcoiris.webp';
import mariposa from '../assets/constellation/perchas/mariposa.webp';
import bosque from '../assets/constellation/perchas/bosque.webp';
import jardin from '../assets/constellation/perchas/jardin.webp';

// Coordinates refer to the shared 541 × 363 preview viewBox.
// Luna retains its original photograph and raised lettering.
interface Art {
  image: ImageMetadata;
  color: string;
  x: number;
  y: number;
  scale: number;
}
export const originalHanger = 'Luna dormilona';
export const hangerArt: Readonly<Partial<Record<string, Art>>> = {
  'Nube viajera': {
    image: nube,
    color: '#46728b',
    x: 264,
    y: 243,
    scale: 0.33,
  },
  'Osito abrazo': {
    image: osito,
    color: '#aa724b',
    x: 252,
    y: 250,
    scale: 0.23,
  },
  'Conejito nube': {
    image: conejo,
    color: '#593839',
    x: 271,
    y: 262,
    scale: 0.32,
  },
  'Arcoíris suave': {
    image: arcoiris,
    color: '#896b99',
    x: 270,
    y: 268,
    scale: 0.31,
  },
  Mariposa: { image: mariposa, color: '#906b9b', x: 265, y: 262, scale: 0.32 },
  'Bosque de sueños': {
    image: bosque,
    color: '#966143',
    x: 271,
    y: 245,
    scale: 0.34,
  },
  'Jardín de Luna': {
    image: jardin,
    color: '#b85474',
    x: 270,
    y: 269,
    scale: 0.29,
  },
};
