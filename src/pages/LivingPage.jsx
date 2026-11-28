import SafetyBox from '../components/SafetyBox.jsx';

export default function LivingPage() {
  return (
    <>
      <div className="prose">
        <h1>Living with coyotes</h1>
        <p>
          Coyotes have spread into Florida on their own from western states and are now found in every county, including
          the barrier islands. They are usually shy and most active around dawn and dusk. Seeing one passing through a
          neighborhood is normal and isn’t a reason for alarm.
        </p>

        <h2>Protect your pets</h2>
        <ul>
          <li>Keep cats indoors, especially at night.</li>
          <li>Walk small dogs on a short leash, and be extra watchful at dawn and dusk.</li>
          <li>Don’t leave pets outside unattended, even in a fenced yard.</li>
        </ul>

        <h2>Don’t invite them in</h2>
        <ul>
          <li>Bring pet food and water bowls inside.</li>
          <li>Pick up fallen fruit and keep trash and compost in closed bins.</li>
          <li>Never feed coyotes. Fed coyotes lose their fear of people, which is when problems start.</li>
        </ul>

        <h2>If you see one up close: haze it</h2>
        <p>
          Make the coyote feel unwelcome so it keeps its natural wariness: stand tall, wave your arms, yell, clap, blow a
          whistle or spray it with a hose. Keep at it until it leaves. Never run away.
        </p>

        <h2>When to call for help</h2>
        <p>
          Report coyotes that approach people, follow them, or act aggressively to the Florida Fish and Wildlife
          Conservation Commission. If anyone is in immediate danger, call 911.
        </p>
      </div>
      <div className="container">
        <SafetyBox />
      </div>
    </>
  );
}
