"use client";

import { useState } from "react";

const testUrl = "https://konstruktortestov.ru/test-10242";

export function StudioQuiz() {
  const [started, setStarted] = useState(false);
  return <section className="studio-quiz" aria-labelledby="quiz-title">
    <h2 id="quiz-title">Подбор татуировки</h2>
    {!started ? <button className="button button-primary" type="button" onClick={() => setStarted(true)}>Пройти тест</button> :
      <iframe src={testUrl + "?i=frame&base_test_id=10242"} title="Какая татуировка мне подойдёт"
        referrerPolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-forms" />}
    <a className="text-link" href={testUrl} target="_blank" rel="noreferrer">Открыть тест в отдельной вкладке</a>
  </section>;
}
