// runs before the page is drawn so it doesn't flash the wrong colors
const theme = localStorage.getItem('theme')
if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme
