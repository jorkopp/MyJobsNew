// Fills in defaults for any profile settings that aren't set.
export function getPreferences(profile = {}) {
  return {
    workTypes: profile.workTypes || [],
    country: profile.country || '',
    city: profile.city || '',
    relocate: profile.relocate || 'no',
    industries: profile.industries || [],
  }
}
