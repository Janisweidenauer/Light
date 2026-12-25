try {
  const theme = localStorage.getItem('light.theme')
  if (theme === 'dark' || theme === 'light') document.documentElement.dataset.theme = theme
} catch {
  // If storage is unavailable, the app still uses the system theme.
}
