'use strict';

(() => {
  const install = document.getElementById('install-app');
  const help = document.getElementById('install-help');
  const offline = document.getElementById('offline-status');
  const standalone = window.matchMedia('(display-mode: standalone)');
  let prompt = null;
  let installed = false;

  function updateInstallButton() {
    install.hidden = installed || standalone.matches || navigator.standalone === true;
  }

  function updateConnectionStatus() {
    offline.hidden = navigator.onLine;
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    prompt = event;
    updateInstallButton();
  });

  window.addEventListener('appinstalled', () => {
    installed = true;
    prompt = null;
    updateInstallButton();
    if (help.open) help.close();
  });

  install.addEventListener('click', async () => {
    if (prompt) {
      const request = prompt;
      prompt = null;
      try {
        await request.prompt();
        const choice = await request.userChoice;
        if (choice.outcome === 'accepted') {
          installed = true;
          updateInstallButton();
        }
        return;
      } catch (error) {
        console.warn('Installation directe indisponible', error);
      }
    }
    if (!help.open) help.showModal();
  });

  document.getElementById('close-install').addEventListener('click', () => help.close());
  standalone.addEventListener('change', updateInstallButton);
  window.addEventListener('online', updateConnectionStatus);
  window.addEventListener('offline', updateConnectionStatus);
  updateInstallButton();
  updateConnectionStatus();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
        .catch(error => console.warn('Mode hors connexion indisponible', error));
    });
  }
})();
