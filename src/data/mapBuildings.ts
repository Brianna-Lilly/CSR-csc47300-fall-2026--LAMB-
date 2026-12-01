// Every building that appears as an image on the campus map.
// To add a building: add one entry here, then add its CSS position
// (.building-<cssKey>, and .title-<cssKey> if showTitle is true) in style.css.

export interface MapBuilding {
  id: string; // must match what FeatureView expects, e.g. 'Shepard'
  name: string; // full name, used in the title list and as the image alt text
  label: string; // short text drawn on top of the building image
  cssKey: string; // used for the CSS classes building-<cssKey> / title-<cssKey>
  image: string; // path inside public/, e.g. '/images/barn3.png'
  showTitle: boolean; // title = one on building, feel free to show or not
  //left it off for ease of positioning, also since some are smaller than others
}

export const mapBuildings: MapBuilding[] = [
  {
    id: 'Shepard',
    name: 'Shepard Hall',
    label: 'Shepard',
    cssKey: 's',
    image: '/images/barn3.png',
    showTitle: true,
  },
  {
    id: 'Marshak',
    name: 'Marshak Science Building',
    label: 'Marshak',
    cssKey: 'm',
    image: '/images/barn2.png',
    showTitle: true,
  },
  {
    id: 'NAC',
    name: 'North Academic Center',
    label: 'NAC',
    cssKey: 'n',
    image: '/images/barn1.png',
    showTitle: true,
  },
  {
    id: 'Steinman',
    name: 'Steinman Hall - The Grove School For Engineering',
    label: 'Steinman',
    cssKey: 'st',
    image: '/images/barn4.png',
    showTitle: false,
  },
  {
    id: 'Baskerville',
    name: 'Baskerville Hall',
    label: 'Baskerville',
    cssKey: 'b',
    image: '/images/barn8.png',
    showTitle: false,
  },
  {
    id: 'Compton',
    name: 'Compton-Goethals Hall',
    label: 'Compton-Goethals Hall',
    cssKey: 'cg',
    image: '/images/Barn6.png',
    showTitle: false,
  },
  {
    id: 'Townsend',
    name: 'Townsend Harris Hall',
    label: 'Townsend Harris',
    cssKey: 't',
    image: '/images/barn7.png',
    showTitle: false,
  },
  {
    id: 'Wingate',
    name: 'Wingate Hall',
    label: 'Wingate',
    cssKey: 'w',
    image: '/images/barn5.webp',
    showTitle: false,
  },
  {
    id: 'Wille',
    name: 'Wille Administration Building',
    label: 'Wille',
    cssKey: 'wa',
    image: '/images/barn9.png',
    showTitle: false,
  },
  /*anything after 10 = hay bales */
  {
    id: 'Spitzer',
    name: 'Spitzer Hall - The Spitzer School of Architecture',
    label: 'Spitzer',
    cssKey: 'sp',
    image: '/images/Hay3.png',
    showTitle: false,
  },
  {
    id: 'Aaron Davis',
    name: 'Aaron Davis Hall - Leonard Davis Center for the Performing Arts',
    label: 'Aaron Davis',
    cssKey: 'a',
    image: '/images/Hay1.png',
    showTitle: false,
  },
  {
    id: 'Schiff House',
    name: 'Schiff House - Child Development Center',
    label: 'Schiff House',
    cssKey: 'sc',
    image: '/images/Hay2.png',
    showTitle: false,
  },
  {
    id: 'The Towers',
    name: 'The Towers',
    label: 'The Towers',
    cssKey: 'tt',
    image: '/images/Hay3.png',
    showTitle: false,
  }, 
  {
    id: 'Center for D & I',
    name: 'City College Center for Discovery & Innovation',
    label: 'Center for D & I',
    cssKey: 'c',
    image: '/images/Hay1.png',
    showTitle: false,
  },
  {
    id: 'Research Center',
    name: 'CUNY Advanced Science Research Center',
    label: 'Research Center',
    cssKey: 'r',
    image: '/images/Hay2.png',
    showTitle: false,
  },
  
];