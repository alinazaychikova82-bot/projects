import { useEffect, useState } from "react";
import MovieList from "../components/MovieList";
import RequestState from "../components/RequestState";
import { discoverSeries, getOnAirSeries, getPopularSeries, getTopRatedSeries, normalizeMovie } from "../services/api";

const RECENT_DAYS = 180;

export default function Series({ favorites, ratings, compareIds, onFavorite, onRate, onCompare, onDetails }) {
  const [data, setData] = useState({ loaded: false, popular: [], topRated: [], onAir: [], newReleases: [], errors: [] });
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const today = new Date();
    const since = new Date(today);
    since.setDate(since.getDate() - RECENT_DAYS);

    Promise.allSettled([
      getPopularSeries(controller.signal),
      getTopRatedSeries(controller.signal),
      getOnAirSeries(controller.signal),
      discoverSeries({
        "first_air_date.gte": since.toISOString().slice(0, 10),
        "first_air_date.lte": today.toISOString().slice(0, 10),
        sort_by: "first_air_date.desc",
      }, controller.signal),
    ]).then((responses) => {
      if (controller.signal.aborted) return;
      const unwrap = (response) => response.status === "fulfilled"
        ? response.value.results.map((item) => item.mediaType ? item : normalizeMovie({ ...item, media_type: "tv" }))
        : [];
      const errors = responses
        .filter((response) => response.status === "rejected")
        .map((response) => response.reason?.message || "Не удалось загрузить часть каталога сериалов.");
      setData({
        loaded: true,
        popular: unwrap(responses[0]),
        topRated: unwrap(responses[1]),
        onAir: unwrap(responses[2]),
        newReleases: responses[3].status === "fulfilled" ? responses[3].value.results : [],
        errors,
      });
    });

    return () => controller.abort();
  }, [reload]);

  const sections = [
    ["Популярные сериалы", "СЕЙЧАС ПОПУЛЯРНО", data.popular],
    ["Сериалы с высоким рейтингом", "ВЫБОР ЗРИТЕЛЕЙ", data.topRated],
    ["Сейчас в эфире", "АКТУАЛЬНЫЕ СЕЗОНЫ", data.onAir],
    ["Новинки сериалов", `ПРЕМЬЕРЫ ЗА ${RECENT_DAYS} ДНЕЙ`, data.newReleases],
  ];

  return (
    <main className="content-wrap page series-page">
      <header className="page-title">
        <span className="eyebrow">СЕРИАЛЫ TMDB</span>
        <h1>Сериалы, которые стоит начать</h1>
        <p>Популярные и рейтинговые сериалы, текущие показы и недавние премьеры — с реальными постерами и оценками TMDB.</p>
      </header>
      {!data.loaded ? (
        <RequestState loading />
      ) : data.errors.length === sections.length ? (
        <RequestState error={data.errors[0]} onRetry={() => setReload((count) => count + 1)} />
      ) : (
        <>
          {data.errors.length > 0 && <p className="inline-notice" role="status">{data.errors[0]}</p>}
          {sections.map(([title, subtitle, movies]) => (
            <MovieList
              key={title}
              title={title}
              subtitle={subtitle}
              horizontal
              movies={movies}
              favorites={favorites.map((movie) => movie.id)}
              ratings={ratings}
              compareIds={compareIds}
              onFavorite={onFavorite}
              onRate={onRate}
              onCompare={onCompare}
              onDetails={onDetails}
              emptyText="В этой подборке пока нет сериалов."
            />
          ))}
        </>
      )}
    </main>
  );
}
