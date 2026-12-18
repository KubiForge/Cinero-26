import './Results.css';

const awards = [
  'Best Film',
  'Best Director',
  'Best Screenplay',
  'Best Cinematography',
  'Best Editing',
  'Acting',
] as const;

export default function ResultsPage() {
  const title = 'Winners';
  const summary = 'Celebrate the films and filmmakers recognized at CINERO’26.';
  const announcement = 'Official award results will be announced soon.';

  return (
    <main className="results-page">
      <div className="results-page__glow" aria-hidden="true" />
      <div className="results-page__content">
        <header className="results-page__header">
          <span className="results-page__eyebrow">CINERO'26 - FESTIVAL RESULTS</span>
          <h1>{title}</h1>
          <p>{summary}</p>
          <div className="results-page__announcement" role="status">
            <span className="results-page__announcement-dot" aria-hidden="true" />
            {announcement}
          </div>
        </header>

        <section className="results-page__categories" aria-label={`${title} details`}>
          <article className="results-category">
            <header className="results-category__header">
              <span className="results-category__number" aria-hidden="true">26</span>
              <div>
                <span className="results-category__division">CINERO'26</span>
                <h2>Award Winners</h2>
              </div>
            </header>

            <p className="results-category__description">
              The official award recipients and their films will be revealed here.
            </p>

            <div className="results-category__awards-heading">Awards and recognitions</div>
            <ul className="results-category__awards">
              {awards.map((award) => <li key={award}>{award}</li>)}
            </ul>

            <footer className="results-category__footer">
              <span className="results-category__status">Coming Soon</span>
              <span className="results-category__footer-note">CINERO'26 OFFICIAL UPDATE</span>
            </footer>
          </article>
        </section>
      </div>
    </main>
  );
}
