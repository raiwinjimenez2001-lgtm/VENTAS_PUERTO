(function () {
  // Registrar Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./sw.js', { scope: './' })
        .catch((err) => console.warn('Error registrando Service Worker:', err));
    });
  }

  // Verificar si ya está instalada (modo standalone)
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  if (isStandalone) return;

  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

  let deferredPrompt = null;
  let modalShown = false;

  // Inyectar estilos del modal y botón flotante
  const style = document.createElement('style');
  style.textContent = `
    #pwa-install-overlay {
      position: fixed;
      inset: 0;
      background: rgba(4, 11, 22, 0.72);
      backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      z-index: 99999;
      animation: pwaFadeIn 0.25s ease-out;
      font-family: "Segoe UI", Arial, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif;
    }
    #pwa-install-modal {
      width: min(380px, 100%);
      background: #0f172a;
      color: #f8fafc;
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 22px;
      padding: 24px;
      text-align: center;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
    }
    #pwa-install-modal img {
      width: 76px;
      height: 76px;
      border-radius: 18px;
      margin: 0 auto 14px;
      display: block;
      box-shadow: 0 10px 24px rgba(249, 115, 22, 0.35);
    }
    #pwa-install-modal h3 {
      font-size: 20px;
      margin: 0 0 8px;
      color: #ffffff;
    }
    #pwa-install-modal p {
      font-size: 14px;
      line-height: 1.5;
      color: #cbd5e1;
      margin: 0 0 18px;
    }
    .pwa-ios-steps {
      text-align: left;
      background: rgba(255, 255, 255, 0.08);
      border-radius: 12px;
      padding: 12px 14px;
      margin-bottom: 18px;
      font-size: 13px;
      color: #e2e8f0;
      line-height: 1.6;
    }
    .pwa-actions {
      display: flex;
      gap: 10px;
    }
    .pwa-btn {
      flex: 1;
      padding: 12px 14px;
      border: none;
      border-radius: 12px;
      font-weight: 700;
      font-size: 14px;
      cursor: pointer;
      transition: transform 0.15s ease, opacity 0.15s ease;
    }
    .pwa-btn:active { transform: scale(0.98); }
    .pwa-btn-primary {
      background: linear-gradient(135deg, #ea580c, #f97316);
      color: #ffffff;
      box-shadow: 0 8px 20px rgba(249, 115, 22, 0.35);
    }
    .pwa-btn-secondary {
      background: rgba(255, 255, 255, 0.12);
      color: #e2e8f0;
    }
    #pwa-floating-btn {
      position: fixed;
      right: 16px;
      bottom: 16px;
      z-index: 99998;
      display: none;
      align-items: center;
      gap: 8px;
      padding: 11px 16px;
      border: none;
      border-radius: 999px;
      background: linear-gradient(135deg, #ea580c, #f97316);
      color: #ffffff;
      font-family: "Segoe UI", Arial, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      box-shadow: 0 10px 25px rgba(234, 88, 12, 0.4);
    }
    @keyframes pwaFadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
  `;
  document.head.appendChild(style);

  function createFloatingButton() {
    if (document.getElementById('pwa-floating-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'pwa-floating-btn';
    btn.type = 'button';
    btn.innerHTML = '📲 Instalar App';
    btn.addEventListener('click', () => {
      if (deferredPrompt) {
        triggerNativeInstall();
      } else {
        showInstallModal(isIOS && isSafari);
      }
    });
    document.body.appendChild(btn);
  }

  function showFloatingButton() {
    createFloatingButton();
    const btn = document.getElementById('pwa-floating-btn');
    if (btn) btn.style.display = 'inline-flex';
  }

  function removeModal() {
    const existing = document.getElementById('pwa-install-overlay');
    if (existing) existing.remove();
  }

  async function triggerNativeInstall() {
    if (!deferredPrompt) return;
    removeModal();
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    deferredPrompt = null;
    if (choice.outcome === 'accepted') {
      const fab = document.getElementById('pwa-floating-btn');
      if (fab) fab.style.display = 'none';
    } else {
      showFloatingButton();
    }
  }

  function showInstallModal(iosMode) {
    removeModal();
    modalShown = true;

    const overlay = document.createElement('div');
    overlay.id = 'pwa-install-overlay';

    if (iosMode) {
      overlay.innerHTML = `
        <div id="pwa-install-modal" role="dialog" aria-modal="true" aria-labelledby="pwa-modal-title">
          <img src="./icons/icon-192x192.png" alt="Ventas PTC" />
          <h3 id="pwa-modal-title">Instalar Ventas PTC</h3>
          <p>Instala esta aplicación en tu pantalla de inicio para acceder más rápido.</p>
          <div class="pwa-ios-steps">
            1. Toca el botón <strong>Compartir</strong> en la barra del navegador.<br />
            2. Selecciona <strong>"Agregar a pantalla de inicio"</strong> y luego <strong>Agregar</strong>.
          </div>
          <div class="pwa-actions">
            <button type="button" class="pwa-btn pwa-btn-primary" id="pwa-btn-close">Entendido</button>
          </div>
        </div>
      `;
    } else {
      overlay.innerHTML = `
        <div id="pwa-install-modal" role="dialog" aria-modal="true" aria-labelledby="pwa-modal-title">
          <img src="./icons/icon-192x192.png" alt="Ventas PTC" />
          <h3 id="pwa-modal-title">¿Instalar Ventas PTC?</h3>
          <p>Instala la app directamente desde tu navegador para abrirla en pantalla completa como una aplicación nativa.</p>
          <div class="pwa-actions">
            <button type="button" class="pwa-btn pwa-btn-secondary" id="pwa-btn-later">Más tarde</button>
            <button type="button" class="pwa-btn pwa-btn-primary" id="pwa-btn-install">Instalar ahora</button>
          </div>
        </div>
      `;
    }

    document.body.appendChild(overlay);

    const btnInstall = document.getElementById('pwa-btn-install');
    const btnLater = document.getElementById('pwa-btn-later');
    const btnClose = document.getElementById('pwa-btn-close');

    if (btnInstall) {
      btnInstall.addEventListener('click', triggerNativeInstall);
    }
    if (btnLater) {
      btnLater.addEventListener('click', () => {
        removeModal();
        showFloatingButton();
      });
    }
    if (btnClose) {
      btnClose.addEventListener('click', () => {
        removeModal();
        showFloatingButton();
      });
    }
  }

  // Capturar el evento nativo de instalación en Chrome / Edge / Android
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (!modalShown) {
      showInstallModal(false);
    } else {
      showFloatingButton();
    }
  });

  // En iOS Safari mostrar instrucciones al abrir
  if (isIOS && isSafari) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        if (!modalShown) showInstallModal(true);
      }, 400);
    });
  }

  // Ocultar controles si se instala correctamente
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    removeModal();
    const fab = document.getElementById('pwa-floating-btn');
    if (fab) fab.style.display = 'none';
  });
})();
