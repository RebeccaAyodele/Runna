export const OAU_LOCATIONS: readonly string[] = [
  'Main Gate',
  'Campus Gate',
  'SUB (Student Union Building)',
  'White House',
  'Senate Building',
  'Moremi Hall',
  'Fajuyi Hall',
  'Awolowo Hall',
  'Angola Hall',
  'Mozambique Hall',
  'Alumni Hall',
  'ETF Hall',
  'Akintola Hall',
  'Muritala Muhammed Hall',
  'Postgraduate Hall',
  'New Buka',
  'Old Buka',
  'Forks & Fingers',
  'Hezekiah Oluwasanmi Library',
  'Spider Building',
  'Amphitheatre',
  'Oduduwa Hall',
  'Computer Building (CSC)',
  'ICT Centre',
  'Faculty of Technology',
  'Faculty of Science',
  'Faculty of Law',
  'Faculty of Arts',
  'Faculty of Social Sciences',
  'Faculty of Education',
  'Faculty of Pharmacy',
  'Faculty of EDM',
  'College of Health Sciences',
  'OAU Health Centre',
  'Sports Complex',
  'Cooperative Building',
  'Bursary',
  'OAUTH (Teaching Hospital)',
];

export function suggestOauLocations(query: string, limit = 5): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const startsWith: string[] = [];
  const includes: string[] = [];

  for (const loc of OAU_LOCATIONS) {
    const lower = loc.toLowerCase();
    if (lower === q) continue;
    if (lower.startsWith(q)) {
      startsWith.push(loc);
    } else if (lower.includes(q)) {
      includes.push(loc);
    }
  }

  return [...startsWith, ...includes].slice(0, limit);
}
