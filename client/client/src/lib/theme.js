// Switches the site between light and dark mode.
export function applyTheme(theme) {
  if (theme === 'light' || theme === 'dark') {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  } else {
    delete document.documentElement.dataset.theme
    localStorage.removeItem('theme')
  }
}
