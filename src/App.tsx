import { useEffect, useState } from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';
import FeatureView from './components/FeatureView';
import DirectoryModal from './components/DirectoryModal';
import ProfileModal from './components/ProfileModal';
import { useAuth } from './data/auth';
import Clock from './components/Clock';
import Sky from './components/Sky';
import { useClock } from './hooks/useClock';
import { mapBuildings } from './data/mapBuildings';
import HayModal from './components/HayModal';

// Page background colors: full day and full night
const DAY_COLOR = [135, 179, 122]; // #87B37A
const NIGHT_COLOR = [26, 36, 27]; // #1a241b

function mixColor(daylight: number): string {
  const rgb = DAY_COLOR.map((day, i) =>
    Math.round(NIGHT_COLOR[i] + (day - NIGHT_COLOR[i]) * daylight)
  );
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function App() {
  const [selectedBuilding, setSelectedBuilding] = useState<string | null>(null);
  const [hoveredBuilding, setHoveredBuilding] = useState<string | null>(null);
  const [showDirectory, setShowDirectory] = useState<boolean>(false);
  const [selectedHayBuilding, setSelectedHayBuilding] = useState<string | null>(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { now, daylight } = useClock();
  const nightMode = daylight < 0.5;
  

  useEffect(() => {
    // Background fades gradually as the sun sets
    document.body.style.backgroundColor = mixColor(daylight);
    // Existing night-mode styles (dark pop-ups, dimmed map) switch on after dusk
    document.body.classList.toggle('night-mode', nightMode);
  }, [daylight, nightMode]);

  const showFeature = (building: string): void => {
    setSelectedBuilding(building);
  };

  const closeFeature = (): void => {
    setSelectedBuilding(null);
  };

  return (
    <div className="container">
      {/* STARS & MOON (fade in at night) */}
      <Sky daylight={daylight} />

      {/* LEFT SIDE - MAP */}
      <div className="side">
        <div className="map-container">
          <img src="/images/CCNYMap.png" alt="CCNY Map" />

          {/* BUILDINGS (add new ones in src/data/mapBuildings.ts) */}
          {mapBuildings.map((b) => {
              const isHay = b.image.toLowerCase().includes('/images/hay');

              return (
                <div
                  key={b.id}
                  className={`building building-${b.cssKey} ${
                    hoveredBuilding === b.id ? 'building-highlight' : ''
                  }`}
                  onClick={() => {
                    if (isHay) {
                      setSelectedHayBuilding(b.name);
                    } else {
                      showFeature(b.id);
                    }
                  }}
                >
                <div className="building-art">
                  <img src={b.image} alt={b.name} />
                  {/* testing */}
                  {!isHay && (
                    <span className="building-label">{b.label}</span>
                  )}
                </div>
              </div>
            );
          })}

          {/* LITTLE LAMBS ON THE GRASS */}
          {[
            { id: 'grass-lamb-1', slot: '1' },
            { id: 'grass-lamb-2', slot: '2' },
            { id: 'grass-lamb-3', slot: '3' },
            { id: 'grass-lamb-4', slot: '4' },
          ].map((lamb) => (
            <img
              key={lamb.id}
              src={
                nightMode
                  ? '/images/Lamb_Icon_Asleep.png'
                  : '/images/Lamb_Icon_Awake.png'
              }
              alt={
                nightMode
                  ? `Sleeping lamb ${lamb.slot} on the grass`
                  : `Awake lamb ${lamb.slot} on the grass`
              }
              className={`grass-lamb grass-lamb-${lamb.slot}`}
            />
          ))}
        </div>
      </div>

      {/* RIGHT SIDE - BUILDING NAMES */}
      <div className="side">
        {mapBuildings.map((b) => (
          <div
            key={b.id}
            className={`title title-${b.cssKey} ${
              hoveredBuilding === b.id ? 'title-highlight' : ''
            }`}
            onMouseEnter={() => setHoveredBuilding(b.id)}
            onMouseLeave={() => setHoveredBuilding(null)}
            onClick={() => showFeature(b.id)}
          >
            {b.name}
          </div>
        ))}
      </div>

      {/* BUILDING POP-UP */}
      {selectedBuilding && (
        <FeatureView
          key={selectedBuilding}
          buildingID={selectedBuilding}
          onClose={closeFeature}
        />
      )}

      {/* HAY POP-UP */}
      {selectedHayBuilding && (
        <HayModal
          buildingName={selectedHayBuilding}
          onClose={() => setSelectedHayBuilding(null)}
        />
      )}

      {/* LAMB ICON, CLOCK & DIRECTORY BUTTON */}
      <div className="directory-btn-container">
        <button
          type="button"
          className="profile-btn"
          title={user ? 'My profile' : 'Log in or sign up'}
          onClick={() => navigate(user ? `/profile/${user.username}` : '/profile')}
        >
          <img
            src={
              nightMode
                ? '/images/Lamb_Icon_Asleep.png'
                : '/images/Lamb_Icon_Awake.png'
            }
            alt={nightMode ? 'Sleeping lamb icon' : 'Awake lamb icon'}
            className="mode-lamb-icon"
          />
        </button>

        <Clock now={now} isNight={nightMode} />

        <button
          type="button"
          className="floating-directory-btn"
          onClick={() => setShowDirectory(true)}
        >
          Campus Directory
        </button>
      </div>

      {/* CAMPUS DIRECTORY MODAL */}
      {showDirectory && (
        <DirectoryModal onClose={() => setShowDirectory(false)} />
      )}

      {/* PROFILE (log in / sign up when logged out) */}
      <Routes>
        <Route path="/profile" element={<ProfileModal />} />
        <Route path="/profile/:username" element={<ProfileModal />} />
        <Route path="*" element={null} />
      </Routes>
    </div>
  );
}

export default App;
