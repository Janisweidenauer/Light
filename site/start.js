// Display an actionable error if a connection drops during the content request.
import('./app.js').catch(error => {
  console.error(error)
  const app = document.querySelector('#app')
  const message = document.createElement('p')
  message.textContent = 'Light konnte die Lerninhalte nicht laden. Prüfe deine Verbindung und lade die Seite erneut.'
  message.setAttribute('role', 'alert')
  const button = document.createElement('button')
  button.className = 'btn primary'
  button.textContent = 'Neu laden'
  button.onclick = () => location.reload()
  app.className = 'wrap empty'
  app.replaceChildren(message, button)
})
