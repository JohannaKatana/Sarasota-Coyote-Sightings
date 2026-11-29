const TIPS = [
  ['Keep pets close', 'Leash at dusk and dawn; bring cats in at night.'],
  ['Remove food', 'Pet bowls, fallen fruit, open trash.'],
  ['Haze it', 'Stand tall, yell, wave arms, make noise.'],
  ['Never feed', 'Fed coyotes lose their fear of people.'],
];

export default function SafetyBox() {
  return (
    <section className="safety" aria-labelledby="safety-title">
      <h2 id="safety-title" className="safety__title">
        Quick Safety Tips
      </h2>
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
