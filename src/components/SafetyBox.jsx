const TIPS = [
  ['Keep pets close', 'Leash at dusk and dawn; bring cats in at night.'],
  ['Remove food', 'Pet bowls, fallen fruit, open trash.'],
  ['Haze it', 'Stand tall, yell, wave arms, make noise.'],
  ['Never feed', 'Fed coyotes lose their fear of people.'],
];

export default function SafetyBox() {
  return (
    <section className="safety" aria-labelledby="safety-title">
      <div className="safety__main">
        <h2 id="safety-title">Coyote acting aggressive?</h2>
        <p>
          This site is a community log, not an emergency line. For a coyote approaching people or behaving
          aggressively, contact the Florida Fish and Wildlife Conservation Commission.
        </p>
        <div className="safety__actions">
          <a href="tel:18884043922" className="btn btn--primary">
            FWC: 888-404-3922
          </a>
          <a href="tel:911" className="btn btn--outline-danger">
            Immediate danger: 911
          </a>
        </div>
      </div>
      <div className="tips">
        {TIPS.map(([title, text]) => (
          <div className="tip" key={title}>
            <strong>{title}</strong>
            <span>{text}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
