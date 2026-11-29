import SafetyBox from '../components/SafetyBox.jsx';

const FWC_FAQ = 'https://myfwc.com/conservation/you-conserve/wildlife/coyotes/faq/';
const FWC_REHABBERS = 'https://myfwc.com/conservation/you-conserve/wildlife/injured-orphaned/';

// Coyote FAQ, written for this site. Facts follow the Florida Fish and
// Wildlife Conservation Commission's coyote guidance (linked at the bottom).
const FAQ = [
  {
    q: 'What does a coyote look like?',
    a: (
      <>
        <figure className="faq__photo">
          <img src="/images/coyote-portrait.jpg" alt="Close-up of a coyote showing its grizzled gray and tan coat, pointed ears and narrow snout" loading="lazy" />
          <figcaption>Note the grizzled gray-and-tan coat, tall pointed ears and narrow snout.</figcaption>
        </figure>
        <p>
          A coyote looks like a lean, medium-sized dog. Most in Florida are grizzled gray with tan or reddish-brown
          patches, with a narrow pointed snout, upright pointed ears and a bushy tail that usually hangs low. Adults here
          typically weigh about 20 to 35 pounds, with males on the larger end. They are often mistaken for stray dogs or
          foxes.
        </p>
      </>
    ),
  },
  {
    q: 'Do coyotes really live in Sarasota?',
    a: (
      <p>
        Yes. Coyotes have been documented in every county in Florida. They do well in rural land, suburbs and even busy
        city neighborhoods, so seeing one in a park, on a golf course or crossing your street is normal. Seeing a coyote
        is not, on its own, a reason to worry.
      </p>
    ),
  },
  {
    q: 'Are coyotes dangerous to people?',
    a: (
      <>
        <p>
          Attacks on people are very rare, and only a handful of bites have been reported in Florida. Coyotes are usually
          shy and avoid us.
        </p>
        <p>
          Problems tend to start when coyotes get used to people, most often because someone is feeding them, on purpose or
          by leaving food out. Those coyotes may show up more in daylight and be harder to scare off. A coyote that is
          sick, injured or protecting pups nearby can also act defensively, so always give them space.
        </p>
      </>
    ),
  },
  {
    q: 'What should I do if a coyote comes toward me?',
    a: (
      <>
        <p>Don’t run. Make yourself big and loud until it leaves. This is called “hazing”:</p>
        <ul>
          <li>Stand tall, wave your arms, shout and stamp your feet.</li>
          <li>Use a noisemaker: an air horn, a whistle, or a “coyote shaker” (a can or bottle with coins or pebbles inside).</li>
          <li>If it keeps coming, spray it with a hose, toss small objects toward it, or hold out a walking stick or umbrella.</li>
        </ul>
        <p>Keep going until the coyote has left the area, so it learns that people mean trouble.</p>
      </>
    ),
  },
  {
    q: 'What if a coyote approaches a child?',
    a: (
      <p>
        An adult should shout and move quickly toward the coyote to scare it, then pick up the child right away. Back away
        slowly while facing the coyote, and be ready to keep hazing it. Teach kids never to run from a coyote and to come
        tell an adult if they see one.
      </p>
    ),
  },
  {
    q: 'How do I protect my dog or cat?',
    a: (
      <>
        <p>Pets are what coyotes are most likely to go after, especially at dawn, dusk and night.</p>
        <ul>
          <li>Keep cats indoors, and don’t let dogs roam.</li>
          <li>Walk small dogs on a short leash (6 feet or less, not retractable), and steer clear of thick brush at dawn and dusk.</li>
          <li>Before letting pets out at night, flip on lights or make some noise first.</li>
          <li>Fences should be at least 6 feet tall, with no gaps underneath for a coyote to slip through.</li>
          <li>If a coyote goes after your pet, picking the pet up can stop it, but be careful: the coyote may keep coming.</li>
        </ul>
      </>
    ),
  },
  {
    q: 'How do I keep coyotes away from my home?',
    a: (
      <>
        <p>Take away the reasons for them to visit. Removing food is the single most effective thing you can do.</p>
        <ul>
          <li>Never feed coyotes. FWC notes that feeding them is illegal in Florida.</li>
          <li>Bring pet food and water bowls inside.</li>
          <li>Keep trash in closed bins, and clean up around grills and bird feeders.</li>
          <li>Pick up fallen fruit.</li>
          <li>Trim thick shrubs and close off spaces under decks or sheds where a coyote could rest.</li>
        </ul>
      </>
    ),
  },
  {
    q: 'Who do I call about an aggressive coyote or an attack?',
    a: (
      <>
        <p>
          If a coyote approaches people closely, doesn’t back off when hazed, acts aggressively, or attacks a person or pet,
          report it to the Florida Fish and Wildlife Conservation Commission at <a href="tel:18884043922">888-404-3922</a> or
          your nearest FWC regional office. If anyone is in immediate danger, call <a href="tel:911">911</a>.
        </p>
        <p>You can also log it here so neighbors know what’s happening nearby.</p>
      </>
    ),
  },
  {
    q: 'Will FWC come and remove or relocate a coyote?',
    a: (
      <>
        <p>
          Generally, no. Moving or removing coyotes doesn’t solve the problem for long: other coyotes move into the open
          territory, and populations can bounce back with larger litters. Taking away food and other attractants works
          better than removal.
        </p>
        <p>
          When a specific coyote has lost its fear of people and keeps causing problems, property owners can hire a
          licensed professional trapper. Trapping and hunting rules apply, so check FWC’s guidance and your local
          ordinances first. USDA Wildlife Services can also give advice: <a href="tel:18664873297">866-487-3297</a>.
        </p>
      </>
    ),
  },
  {
    q: 'I saw a sick, injured or mangy coyote. What should I do?',
    a: (
      <p>
        Keep your distance and keep pets away. FWC does not care for sick or injured coyotes, but a licensed wildlife
        rehabilitator may be able to help. FWC keeps a <a href={FWC_REHABBERS} target="_blank" rel="noreferrer">list of
        licensed wildlife rehabilitators by county</a>. Mange (patchy hair loss) is common in coyotes. You can report it here as “Looked sick
        or injured.”
      </p>
    ),
  },
  {
    q: 'Should I report every coyote I see on this site?',
    a: (
      <p>
        Yes, please! Every report, even a quick “saw one crossing the road,” helps show where and when coyotes are active
        around Sarasota. If someone already reported the same coyote, tap “I saw it too” on their report instead of adding
        a new one.
      </p>
    ),
  },
];

export default function LivingPage() {
  return (
    <>
      <div className="page-banner">
        <img src="/images/coyote-banner.jpg" alt="A coyote trotting across a grassy yard at the edge of the woods" />
      </div>
      <div className="prose">
        <h1>Living with Coyotes FAQ</h1>
        <p>
          Coyotes have spread into Florida on their own and now live in every county, including the barrier islands.
          They’re usually shy and most active around dawn and dusk. Here are answers to the questions neighbors ask most.
        </p>

        <h2>Frequently asked questions</h2>
        <div className="faq">
          {FAQ.map(({ q, a }, i) => (
            <details key={q} className="faq__item" open={i === 0}>
              <summary>{q}</summary>
              <div className="faq__answer">{a}</div>
            </details>
          ))}
        </div>

        <p className="small-note" style={{ marginTop: 20 }}>
          Source: Florida Fish and Wildlife Conservation Commission (FWC). For FWC’s complete official guidance, see{' '}
          <a href={FWC_FAQ} target="_blank" rel="noreferrer">
            FWC’s coyote FAQ
          </a>
          . This site is a community project and is not affiliated with FWC.
        </p>
      </div>
      <div className="container">
        <SafetyBox />
      </div>
    </>
  );
}
