import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getPersonDetails } from "../services/api";
import MovieList from "../components/MovieList";
import RequestState from "../components/RequestState";

export default function ActorDetails({ favorites, ratings, onFavorite, onRate, onCompare, compareIds, onDetails }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [personData, setPersonData] = useState({ key: "", person: null, error: "" });
  const [reload, setReload] = useState(0);
  const requestKey = `${id}:${reload}`;
  const loading = personData.key !== requestKey;
  const error = personData.key === requestKey ? personData.error : "";
  const person = personData.key === requestKey ? personData.person : null;

  useEffect(() => {
    const controller = new AbortController();
    getPersonDetails(id, controller.signal)
      .then((result) => setPersonData({ key: requestKey, person: result, error: "" }))
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setPersonData({ key: requestKey, person: null, error: requestError.message });
      });
    return () => controller.abort();
  }, [id, reload, requestKey]);

  return (
    <main className="content-wrap page actor-page">
      {loading || error || !person ? (
        <RequestState loading={loading} error={error} onRetry={() => setReload((count) => count + 1)} />
      ) : (
        <>
          <button type="button" className="back-button actor-back" onClick={() => navigate(-1)}>← Назад</button>
          <section className="actor-profile">
            {person.profile
              ? <img className="actor-photo" src={person.profile} alt={person.name} />
              : <div className="actor-photo actor-photo-placeholder">{person.name[0]}</div>}
            <div>
              <span className="eyebrow">{person.department || "АКТЁР"}</span>
              <h1>{person.name}</h1>
              {person.birthday && <p className="actor-facts">Дата рождения: {person.birthday}{person.placeOfBirth ? ` · ${person.placeOfBirth}` : ""}</p>}
              <p className="actor-biography">{person.biography}</p>
            </div>
          </section>
          <section className="actor-filmography">
            <div className="section-heading">
              <div><span className="eyebrow">ФИЛЬМОГРАФИЯ</span><h2>Фильмы и сериалы</h2></div>
            </div>
            <MovieList
              movies={person.credits}
              favorites={favorites.map((movie) => movie.id)}
              ratings={ratings}
              compareIds={compareIds}
              onFavorite={onFavorite}
              onRate={onRate}
              onCompare={onCompare}
              onDetails={onDetails}
              emptyText="В фильмографии пока нет доступных работ."
            />
          </section>
        </>
      )}
    </main>
  );
}
