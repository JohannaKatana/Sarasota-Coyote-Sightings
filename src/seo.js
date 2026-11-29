// Search-engine titles and descriptions for each page.
// scripts/prerender-meta.js also uses this to write a page with the right
// <head> for every route, so Google and link previews see them right away.

export const SITE_URL = 'https://www.sarasotacoyotesightings.com';
export const SITE_NAME = 'Sarasota Coyote Sightings';

export const PAGES = {
  '/': {
    title: 'Sarasota Coyote Sightings | Report & Map Coyotes in Sarasota, FL',
    description:
      'Seen a coyote in Sarasota? Report it in a minute and see a live map of coyote sightings across Sarasota County, from Siesta Key and Venice to Lakewood Ranch and North Port.',
  },
  '/map': {
    title: 'Sarasota Coyote Sightings Map | Coyotes Near Me in Sarasota County',
    description:
      'Interactive map of coyote sightings in Sarasota County, Florida. Filter by area, date and report type, including recent FWC coyote reports.',
  },
  '/report': {
    title: 'Report a Coyote Sighting in Sarasota | Sarasota Coyote Sightings',
    description:
      'Saw a coyote in Sarasota County? Drop a pin, add the time and a photo, and help neighbors stay informed. Reports are anonymous.',
  },
  '/recent': {
    title: 'Recent Coyote Sightings in Sarasota | Sarasota Coyote Sightings',
    description: 'The latest coyote sightings reported by neighbors around Sarasota County, Florida.',
  },
  '/living-with-coyotes': {
    title: 'Living with Coyotes FAQ | Coyotes in Sarasota, Florida',
    description:
      'Are coyotes dangerous? How do I protect my dog or cat? What to do if a coyote approaches. Answers for Sarasota residents, based on FWC guidance.',
  },
  '/contact': {
    title: 'Contact | Sarasota Coyote Sightings',
    description: 'Questions, suggestions or a report to flag? Contact the Sarasota Coyote Sightings team.',
  },
  '/about': {
    title: 'About | Sarasota Coyote Sightings',
    description: 'A community project mapping coyote sightings in Sarasota County, Florida. How reports, privacy and data work.',
  },
};

export function metaFor(path) {
  return PAGES[path] ?? { title: SITE_NAME, description: PAGES['/'].description };
}
