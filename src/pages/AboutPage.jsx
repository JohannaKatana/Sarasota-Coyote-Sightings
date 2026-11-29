export default function AboutPage() {
  return (
    <div className="prose">
      <h1>About this project</h1>
      <p>
        Sarasota Coyote Sightings is a community log where neighbors share where and when they see coyotes. Putting
        reports on one map helps pet owners know what’s nearby and makes patterns visible over time. This is a volunteer
        project. It is not affiliated with the Florida Fish and Wildlife Conservation Commission (FWC) or Sarasota County.
      </p>

      <h2 id="privacy">Privacy</h2>
      <ul>
        <li>Reports are anonymous by default. Your name only appears if you choose to show it.</li>
        <li>Your email is never shown publicly and is only used if we need to follow up.</li>
        <li>Locations are rounded to about a block on the public map so no one’s home is pinpointed.</li>
        <li>Location data (GPS) is removed from photos before they are saved.</li>
        <li>Every report is reviewed before it appears on the public map.</li>
      </ul>

      <h2 id="data">Data</h2>
      <p>
        Reports are community observations, not official counts. Several people may report the same coyote, which is why
        each report has an “I saw it too” button instead of being counted again.
      </p>
      <p>
        Area boundaries on the map (cities, towns and communities such as Siesta Key or Osprey) come from the US Census
        Bureau. Reports are grouped by where their pin falls, not by the neighborhood name someone typed.
      </p>
      <p>
        Blue “FWC report” pins show coyote incidents reported to the Florida Fish and Wildlife Conservation Commission in
        Sarasota County over the past year. Data source: Florida Fish and Wildlife Conservation Commission (FWC), Fish and
        Wildlife Research Institute. These are shown separately and are not counted as reports made on this site.
      </p>

      <h2 id="contact">Contact</h2>
      <p>
        To flag a report, suggest an improvement or get in touch, email <a href="mailto:hello@sarasotacoyotesightings.com">hello@sarasotacoyotesightings.com</a>.
      </p>
    </div>
  );
}
