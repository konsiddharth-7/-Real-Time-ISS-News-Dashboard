import { useState, useCallback } from 'react';

const NEWS_KEY = import.meta.env.VITE_NEWS_API_KEY;
const CACHE_TTL = 15 * 60 * 1000;
const BASE = 'https://newsdata.io/api/1/news';

const CATEGORIES = [
  { id: 'technology', label: '💻 Tech' },
  { id: 'science', label: '🔬 Science' },
  { id: 'world', label: '🌍 World' },
  { id: 'health', label: '❤️ Health' },
  { id: 'sports', label: '⚽ Sports' },
];

function getCached(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const { data, ts } = JSON.parse(raw);
    if (Date.now() - ts > CACHE_TTL) { localStorage.removeItem(key); return null; }
    return data;
  } catch { return null; }
}

function setCache(key, data) {
  try { localStorage.setItem(key, JSON.stringify({ data, ts: Date.now() })); } catch {}
}

export { CATEGORIES };

export default function useNews() {
  const [articlesByCategory, setArticlesByCategory] = useState({});
  const [loading, setLoading] = useState({});
  const [errors, setErrors] = useState({});

  const fetchCategory = useCallback(async (category, force = false) => {
    const cacheKey = `news_${category}`;
    if (!force) {
      const cached = getCached(cacheKey);
      if (cached) {
        setArticlesByCategory(prev => ({ ...prev, [category]: cached }));
        return;
      }
    }

    setLoading(prev => ({ ...prev, [category]: true }));
    setErrors(prev => ({ ...prev, [category]: null }));

    try {
      const url = `${BASE}?apikey=${NEWS_KEY}&category=${category}&language=en&size=10`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.status === 'success') {
        const articles = (data.results || []).slice(0, 10);
        setCache(cacheKey, articles);
        setArticlesByCategory(prev => ({ ...prev, [category]: articles }));
      } else {
        throw new Error(data.message || 'API error');
      }
    } catch (e) {
      setErrors(prev => ({ ...prev, [category]: e.message }));
    } finally {
      setLoading(prev => ({ ...prev, [category]: false }));
    }
  }, []);

  const fetchAll = useCallback(async () => {
    for (const cat of CATEGORIES) {
      fetchCategory(cat.id);
    }
  }, [fetchCategory]);

  return { articlesByCategory, loading, errors, fetchCategory, fetchAll, CATEGORIES };
}
