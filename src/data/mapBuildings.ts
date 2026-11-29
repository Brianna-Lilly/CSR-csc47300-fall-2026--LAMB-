// Every building that appears as an image on the campus map.
// To add a building: add one entry here, then add its CSS position
// (.building-<cssKey>, and .title-<cssKey> if showTitle is true) in style.css.

export interface MapBuilding {
  id: string; // must match what FeatureView expects, e.g. 'Shepard'
  name: string; // full name, used in the title list and as the image alt text
  label: string; // short text drawn on top of the building image
  cssKey: string; // used for the CSS classes building-<cssKey> / title-<cssKey>
  image: string; // path inside public/, e.g. '/images/barn3.png'
  showTitle: boolean; // false if the name is already part of CCNYMap.png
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
];