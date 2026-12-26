// Air quality now, a 48-hour forecast and an example map of the city.
import { useState } from 'react';
import { useLoad } from '../useLoad.js';
import { airLevel } from '../data.js';
import { formatWindow } from '../dates.js';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';
import CityMap from '../components/CityMap.jsx';
import LineChart from '../components/LineChart.jsx';
import { t } from '../i18n.js';

export default function AirPage() {
  const { data: air, error, reload } = useLoad('/air');
  const places = useLoad('/places');
  const [picked, setPicked] = useState(null);

  if (!air) return error ? <ErrorMessage error={error} onRetry={reload} /> : <Loading text={t('Loading the air data')} />;

  const level = airLevel(air.aqi);
  const start = air.hours.findIndex((hour) => hour.time === air.clean_window.from);
  const pins = places.data?.filter((place) => place.map_x !== null) ?? [];
  const selected = picked ?? pins[0];

  return (
    <>
      <h1>{t('Air in Almaty')}</h1>
      <section className={`air-now ${level.key}`}>
        <strong>{air.aqi}</strong>
        <div>
          <h2>{t(level.label)}</h2>
          <p>US AQI. PM2.5: {air.pm25} {t('µg/m³')}</p>
          <p>{t(level.advice)}</p>
        </div>
      </section>
      <p className="muted">
        {air.source === 'live'
          ? <>{t('Live data:')} <a href="https://open-meteo.com/">Open-Meteo</a>, CAMS, {air.updated_at.slice(11)}. {t('One value for the whole city.')}</>
          : t('Sample data: the live service is not available right now.')}
      </p>

      <section className="card">
        <h2>{t('Open the windows: {time}', { time: formatWindow(air.clean_window) })}</h2>
        <p>{t('These are the cleanest 3 hours in the next 24, about {aqi} AQI. The green band shows them.', { aqi: air.clean_window.average })}</p>
        <LineChart
          title={t('Air quality forecast for 48 hours, US AQI')}
          points={air.hours.map((hour) => ({ label: hour.time.slice(11), value: hour.aqi }))}
          highlight={{ from: start, to: start + air.clean_window.hours }}
          labelEvery={6}
        />
      </section>

      <section className="card">
        <h2>{t('Lower city and mountains')}</h2>
        <p>{t('Smog often stays in the lower part of the city, and the air near the mountains can be cleaner.')} <strong>{t('The numbers on this map are examples, not live data.')}</strong></p>
        <ErrorMessage error={places.error} onRetry={places.reload} />
        {selected && (
          <>
            <CityMap places={pins} selected={selected} onSelect={setPicked} />
            <p className="map-info" role="status"><strong>{t(selected.name)}</strong>, {t(selected.area)}. {t('Example value:')} {selected.sample_aqi}, {t(airLevel(selected.sample_aqi).label).toLowerCase()}.</p>
          </>
        )}
      </section>
    </>
  );
}
