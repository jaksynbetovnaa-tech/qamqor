// A simple drawing of Almaty with points. North is at the top, mountains are at the bottom.
import { airLevel } from '../data.js';
import { t } from '../i18n.js';

export default function CityMap({ places, selected, onSelect }) {
  return (
    <svg className="map" viewBox="0 0 560 350" role="group" aria-label={t('Map of Almaty with example air values')}>
      <rect width="560" height="350" className="map-ground" />
      <path d="M0 350V302L75 274L155 308L245 262L340 296L440 258L520 294L560 278V350Z" className="map-hill" />
      <path d="M0 350V326L105 300L210 334L315 296L425 328L505 294L560 316V350Z" className="map-mountain" />
      <g className="road">
        <path d="M15 112Q280 105 545 115" /><path d="M20 164Q280 160 535 158" /><path d="M30 246Q280 252 530 238" />
        <path d="M338 20L352 256" /><path d="M428 40L462 290" />
      </g>
      <text x="270" y="104">{t('Raiymbek Ave')}</text>
      <text x="235" y="156">{t('Abai Ave')}</text>
      <text x="250" y="243">{t('Al-Farabi Ave')}</text>
      <text x="280" y="343" textAnchor="middle" className="map-title">{t('ILE-ALATAU MOUNTAINS')}</text>

      {places.map((place) => {
        const isSelected = place.id === selected.id;
        return (
          <g
            key={place.id}
            className={`pin ${airLevel(place.sample_aqi).key} ${isSelected ? 'selected' : ''}`}
            role="button"
            tabIndex="0"
            aria-label={`${t(place.name)}: ${place.sample_aqi}`}
            onClick={() => onSelect(place)}
            onKeyDown={(event) => { if (event.key === 'Enter') onSelect(place); }}
          >
            <circle cx={place.map_x} cy={place.map_y} r={isSelected ? 20 : 16} />
            <text x={place.map_x} y={place.map_y + 4} textAnchor="middle">{place.sample_aqi}</text>
          </g>
        );
      })}
    </svg>
  );
}
