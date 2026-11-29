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

export const COUNT_OPTIONS = ['1', '2', '3+', 'Not sure'];
