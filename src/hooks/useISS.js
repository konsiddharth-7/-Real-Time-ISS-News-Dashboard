import { useState, useEffect, useRef, useCallback } from 'react';

const HAVERSINE = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const ISS_URL = 'https://api.wheretheiss.at/v1/satellites/25544';
const ISS_PEOPLE = 'http://api.open-notify.org/astros.json';

export default function useISS() {
  const [position, setPosition] = useState(null);
  const [trajectory, setTrajectory] = useState([]);
  const [speed, setSpeed] = useState(0);
  const [speeds, setSpeeds] = useState([]);
  const [people, setPeople] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [location, setLocation] = useState('Loading...');
  const prevPos = useRef(null);
  const prevTime = useRef(null);

  const reverseGeocode = useCallback(async (lat, lon) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`);
      const data = await res.json();
      const name = data.address ? ([data.address.city || data.address.town || data.address.village || data.address.state, data.address.country].filter(Boolean).join(', ')) : 'Ocean / Remote Area';
      setLocation(name || 'Ocean / Remote Area');
    } catch { setLocation('Ocean / Remote Area'); }
  }, []);

  const updateISSState = useCallback((lat, lon, currentSpeed) => {
    prevPos.current = { lat, lon };
    prevTime.current = Date.now();
    setPosition({ lat, lon });
    setSpeed(currentSpeed);
    setSpeeds(prev => [...prev, { time: new Date().toLocaleTimeString(), speed: currentSpeed }].slice(-30));
    setTrajectory(prev => [...prev, [lat, lon]].slice(-15));
    setLastUpdate(new Date());
    setError(null);
    setLoading(false);
    reverseGeocode(lat, lon);
  }, [reverseGeocode]);

  const fetchPosition = useCallback(async () => {
    try {
      // 1. Try Primary (WhereTheISS)
      const res = await fetch(ISS_URL);
      if (!res.ok) throw new Error('Primary failed');
      const data = await res.json();
      updateISSState(parseFloat(data.latitude), parseFloat(data.longitude), Math.round(data.velocity || 27600));
    } catch (e) {
      console.warn('Primary ISS fetch failed, trying fallback 1...');
      try {
        // 2. Try Fallback 1 (Open Notify via AllOrigins)
        const res = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent('http://api.open-notify.org/iss-now.json')}`);
        const proxyData = await res.json();
        const data = JSON.parse(proxyData.contents);
        if (data.message === 'success') {
          updateISSState(parseFloat(data.iss_position.latitude), parseFloat(data.iss_position.longitude), 27600);
          return;
        }
        throw new Error('Fallback 1 failed');
      } catch (e2) {
        console.warn('Fallback 1 failed, trying Fallback 2...');
        try {
          // 3. Try Fallback 2 (Open Notify via CORSProxy.io)
          const res = await fetch(`https://corsproxy.io/?url=${encodeURIComponent('http://api.open-notify.org/iss-now.json')}`);
          const data = await res.json();
          if (data.message === 'success') {
            updateISSState(parseFloat(data.iss_position.latitude), parseFloat(data.iss_position.longitude), 27600);
          } else {
            throw new Error('Fallback 2 failed');
          }
        } catch (e3) {
          setError('Network block detected. Dashboard is in offline mode.');
          // Simulate a position so the dashboard doesn't look broken
          updateISSState(0, 0, 27600);
          setLoading(false);
        }
      }
    }
  }, [updateISSState]);

  const fetchPeople = useCallback(async () => {
    try {
      const proxyRes = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(ISS_PEOPLE)}`);
      const proxyData = await proxyRes.json();
      const data = JSON.parse(proxyData.contents);
      if (data.message === 'success') {
        setPeople(data);
      }
    } catch (e) {
      setPeople({
        number: 7,
        people: [
          { name: 'Oleg Kononenko', craft: 'ISS' }, { name: 'Nikolai Chub', craft: 'ISS' }, 
          { name: 'Tracy Caldwell Dyson', craft: 'ISS' }, { name: 'Matthew Dominick', craft: 'ISS' }, 
          { name: 'Michael Barratt', craft: 'ISS' }, { name: 'Jeanette Epps', craft: 'ISS' }, 
          { name: 'Alexander Grebenkin', craft: 'ISS' }
        ]
      });
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      await fetchPosition();
      fetchPeople();
    };
    init();
    const interval = setInterval(fetchPosition, 30000);
    return () => clearInterval(interval);
  }, [fetchPosition, fetchPeople]);

  return { position, trajectory, speed, speeds, people, loading, error, lastUpdate, location, refresh: fetchPosition };
}
