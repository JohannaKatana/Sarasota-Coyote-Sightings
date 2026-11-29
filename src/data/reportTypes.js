// The kinds of report people can file. Colors live in src/styles/theme.css
// (--color-sighting, --color-pet, --color-bold, --color-sick).
export const REPORT_TYPES = [
  {
    id: 'sighting',
    label: 'Just saw it',
    short: 'Sighting',
    description: 'Passing through, kept its distance',
    tone: 'sighting',
  },
  {
    id: 'bold',
    label: 'It approached or followed',
    short: 'Bold / aggressive',
    description: 'Didn’t run off when it saw people',
    tone: 'bold',
  },
  {
    id: 'pet',
    label: 'Pet encounter',
    short: 'Pet encounter',
    description: 'Chased, attacked or stalked a pet',
    tone: 'pet',
  },
  {
    id: 'sick',
    label: 'Looked sick or injured',
    short: 'Sick / injured',
    description: 'Mange, limping, very thin',
    tone: 'sick',
  },
  {
    id: 'dead',
    label: 'Dead / roadkill',
    short: 'Dead / roadkill',
    description: 'Helps us map road crossings',
    tone: 'sick',
  },
];

export const LEGEND = [
  { tone: 'sighting', label: 'Recent Sighting' },
  { tone: 'pet', label: 'Pet encounter' },
  { tone: 'bold', label: 'Bold / aggressive' },
  { tone: 'sick', label: 'Sick / dead' },
];

export function getType(id) {
  return REPORT_TYPES.find((t) => t.id === id) ?? REPORT_TYPES[0];
}

export const COUNT_OPTIONS = ['1', '2', '3+'];

// "The coyote I saw was:" choices on the report form. Each one is also filed
// under one of the report categories above (type), which sets its map color.
export const BEHAVIORS = [
  { id: 'walking', label: 'Walking or traveling', type: 'sighting' },
  { id: 'resting', label: 'Resting or lying down', type: 'sighting' },
  { id: 'eating', label: 'Eating', type: 'sighting' },
  { id: 'following', label: 'Following or Approaching', type: 'bold' },
  { id: 'aggressive_pet', label: 'Aggressive towards a pet', type: 'pet' },
  { id: 'aggressive_person', label: 'Aggressive towards a person', type: 'bold' },
  { id: 'sick', label: 'Sick or injured', type: 'sick' },
  { id: 'deceased', label: 'Deceased', type: 'dead' },
  { id: 'heard', label: 'I heard a coyote nearby (howling or yipping)', type: 'sighting' },
  { id: 'pups', label: 'Pups or den', type: 'sighting' },
];

export function getBehavior(id) {
  return BEHAVIORS.find((b) => b.id === id) ?? null;
}

/** The label shown on a report: its specific behavior if known, otherwise its category. */
export function reportLabel(s) {
  return getBehavior(s.behavior)?.label ?? getType(s.type).short;
}

// Shown for reports that came in without a photo (public/images/default-sighting.jpg).
export const DEFAULT_PHOTO = '/images/default-sighting.jpg';
