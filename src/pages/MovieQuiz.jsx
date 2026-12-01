import { useState } from "react";
import { RotateCcw, Trophy } from "lucide-react";

const questions = [
  { category: "Жанры", question: "Как называется жанр, в котором часто встречаются магия и мифические существа?", options: ["Фэнтези", "Документальный", "Вестерн", "Мелодрама"], answer: 0 },
  { category: "Киноистория", question: "В каком городе находится знаменитый знак Hollywood?", options: ["Нью-Йорк", "Лос-Анджелес", "Чикаго", "Бостон"], answer: 1 },
  { category: "Анимация", question: "Как называется японская анимация?", options: ["Аниме", "Манга", "Кабуки", "Хайку"], answer: 0 },
  { category: "Актёры", question: "Кто из перечисленных — актёр?", options: ["Кристофер Нолан", "Мэрил Стрип", "Хаяо Миядзаки", "Грета Гервиг"], answer: 1 },
  { category: "Кинопрофессии", question: "Кто отвечает за художественное руководство съёмками фильма?", options: ["Режиссёр", "Киномеханик", "Критик", "Каскадёр"], answer: 0 },
  { category: "Жанры", question: "Какой жанр обычно строится вокруг расследования загадки?", options: ["Детектив", "Мюзикл", "Спорт", "Романтическая комедия"], answer: 0 },
];

export default function MovieQuiz() {
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState([]);
  const finished = started && step >= questions.length;
  const question = questions[step];
  const score = answers.filter((answer, index) => answer === questions[index].answer).length;

  function chooseAnswer(index) {
    if (answers[step] !== undefined) return;
    setAnswers((current) => [...current, index]);
    window.setTimeout(() => setStep((current) => current + 1), 350);
  }

  function restart() {
    setStarted(true);
    setStep(0);
    setAnswers([]);
  }

  return (
    <main className="content-wrap page quiz-page">
      <header className="page-title">
        <span className="eyebrow">MOVIEMATCH QUIZ</span>
        <h1>Проверь свою киноманскую интуицию</h1>
        <p>Шесть коротких вопросов о кино, жанрах и кинопрофессиях.</p>
      </header>
      {!started ? (
        <section className="quiz-panel">
          <Trophy size={38} />
          <h2>Готов проверить себя?</h2>
          <p>Выбери один ответ на каждый вопрос. В конце узнаешь свой результат.</p>
          <button type="button" className="primary-button" onClick={restart}>Начать викторину</button>
        </section>
      ) : finished ? (
        <section className="quiz-panel">
          <Trophy size={42} />
          <span className="eyebrow">ВИКТОРИНА ЗАВЕРШЕНА</span>
          <h2>Твой результат: {score} из {questions.length}</h2>
          <p>{score === questions.length ? "Идеально! Ты настоящий киноман." : "Отличный повод открыть для себя ещё больше кино."}</p>
          <button type="button" className="primary-button" onClick={restart}><RotateCcw size={16} /> Начать заново</button>
        </section>
      ) : (
        <section className="quiz-panel" aria-live="polite">
          <div className="quiz-progress"><span>{question.category}</span><span>{step + 1} / {questions.length}</span></div>
          <h2>{question.question}</h2>
          <div className="quiz-options">
            {question.options.map((option, index) => (
              <button
                type="button"
                key={option}
                className={answers[step] === index ? (index === question.answer ? "quiz-option correct" : "quiz-option incorrect") : "quiz-option"}
                disabled={answers[step] !== undefined}
                onClick={() => chooseAnswer(index)}
              >
                {option}
              </button>
            ))}
          </div>
          <div className="quiz-progress-track"><i style={{ width: `${((step + 1) / questions.length) * 100}%` }} /></div>
        </section>
      )}
    </main>
  );
}
