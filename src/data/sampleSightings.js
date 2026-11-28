// SAMPLE DATA so the site has something to show before the real database
// (Supabase) is connected. Times are relative to "now" so the map's
// "Last 7 days" filter always has reports in it.

const HOUR = 60 * 60 * 1000;
const ago = (hours) => new Date(Date.now() - hours * HOUR).toISOString();

export const SAMPLE_SIGHTINGS = [
  { id: 's1', neighborhood: 'Siesta Key', lat: 27.2672, lng: -82.5476, seenAt: ago(4), type: 'sighting', count: '2', notes: 'Two coyotes trotting along Beach Rd just before sunrise, heading toward the dunes.', photo: '/images/coyote-thumb.jpg', confirmations: 3 },
  { id: 's2', neighborhood: 'Laurel Park', lat: 27.3298, lng: -82.5361, seenAt: ago(9), type: 'sighting', count: '1', notes: 'Trotted down the sidewalk on S Orange Ave heading south, then cut through a yard toward the creek. Didn’t seem bothered by cars.', photo: '/images/hero-coyote.jpg', confirmations: 4 },
  { id: 's3', neighborhood: 'Avondale', lat: 27.3472, lng: -82.5335, seenAt: ago(30), type: 'pet', count: '1', notes: 'Followed my small dog and me for half a block around 8 pm. Left when I yelled and clapped.', photo: null, confirmations: 1 },
  { id: 's4', neighborhood: 'Harbor Acres', lat: 27.3082, lng: -82.5466, seenAt: ago(52), type: 'bold', count: '2', notes: 'Did not run when we walked toward it. Stood in the street watching us for about a minute.', photo: '/images/coyote-thumb.jpg', confirmations: 2 },
  { id: 's5', neighborhood: 'Longboat Key', lat: 27.3958, lng: -82.6451, seenAt: ago(75), type: 'sighting', count: '1', notes: 'Crossing Gulf of Mexico Dr near the golf course late at night.', photo: null, confirmations: 0 },
  { id: 's6', neighborhood: 'Southside Village', lat: 27.3171, lng: -82.5312, seenAt: ago(98), type: 'sighting', count: '1', notes: 'Early morning near Hillview St. Looked healthy.', photo: null, confirmations: 1 },
  { id: 's7', neighborhood: 'Lido Key', lat: 27.3156, lng: -82.5776, seenAt: ago(140), type: 'sighting', count: '1', notes: 'Near the beach parking lot at dusk.', photo: '/images/coyote-thumb.jpg', confirmations: 0 },
  { id: 's8', neighborhood: 'Gulf Gate', lat: 27.2573, lng: -82.5128, seenAt: ago(190), type: 'sick', count: '1', notes: 'Thin with patchy fur on its tail, possibly mange.', photo: null, confirmations: 0 },
  { id: 's9', neighborhood: 'Arlington Park', lat: 27.3166, lng: -82.5172, seenAt: ago(260), type: 'pet', count: '2', notes: 'Chased our cat up a tree in the back yard around 6 am.', photo: null, confirmations: 2 },
  { id: 's10', neighborhood: 'Bird Key', lat: 27.3207, lng: -82.5642, seenAt: ago(340), type: 'sighting', count: '1', notes: 'Walking along the seawall at dawn.', photo: null, confirmations: 0 },
  { id: 's11', neighborhood: 'Indian Beach / Sapphire Shores', lat: 27.3651, lng: -82.5584, seenAt: ago(420), type: 'sighting', count: '3+', notes: 'Heard yipping, then saw three crossing the road near the bay.', photo: null, confirmations: 1 },
  { id: 's12', neighborhood: 'Laurel Park', lat: 27.3315, lng: -82.5342, seenAt: ago(560), type: 'sighting', count: '2', notes: 'Two coyotes near the creek behind the houses around 7 pm.', photo: null, confirmations: 0 },
  { id: 's13', neighborhood: 'Siesta Key', lat: 27.2742, lng: -82.5531, seenAt: ago(800), type: 'dead', count: '1', notes: 'Hit by a car on Midnight Pass Rd.', photo: null, confirmations: 0 },
  { id: 's14', neighborhood: 'Venice', lat: 27.0998, lng: -82.4543, seenAt: ago(1100), type: 'sighting', count: '1', notes: 'Near the jetty at sunrise.', photo: null, confirmations: 0 },
  { id: 's15', neighborhood: 'Gillespie Park', lat: 27.3418, lng: -82.5401, seenAt: ago(1500), type: 'bold', count: '1', notes: 'Approached a group at the park and did not leave when hazed at first.', photo: null, confirmations: 3 },
].map((s) => ({ status: 'approved', anonymous: true, createdAt: s.seenAt, ...s }));
