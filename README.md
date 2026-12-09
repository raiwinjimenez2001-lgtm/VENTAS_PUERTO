# Ventas PTC - Portal de Reportes (PWA)

Aplicación web progresiva (PWA) lista para subir a GitHub y publicar en **GitHub Pages**, con aviso automático de instalación al abrir desde el navegador.

## Archivos incluidos
- `index.html`: Pantalla principal del portal.
- `Recidencial.html`: Formulario Contrato FTTH.
- `Comercio.html`: Formulario Contrato FTTO.
- `Prospectos.html`: Formulario de Prospectos.
- `manifest.json`: Configuración de la PWA (nombre, colores e íconos).
- `sw.js`: Service Worker para instalación y soporte offline.
- `pwa-install.js`: Script que solicita instalar la app apenas se abre en el navegador (Chrome/Edge/Android e instrucciones en iOS Safari).
- la raíz del repositorio: Íconos generados en los tamaños requeridos (`192x192`, `512x512`, maskable y Apple Touch Icon).
- `.nojekyll` y `.gitignore`: Archivos de configuración para Git y GitHub Pages.

## Cómo subirlo a GitHub y activar la instalación
1. Descomprime el archivo y entra en la carpeta del proyecto.
2. Inicializa Git y sube los archivos a tu repositorio:
   ```bash
   git init
   git add .
   git commit -m "Subir app Ventas PTC PWA"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
   git push -u origin main
   ```
3. En GitHub, ve a **Settings → Pages**.
4. En **Source**, selecciona **Deploy from a branch**, elige la rama `main` y la carpeta `/ (root)`, y guarda.
5. Espera 1-2 minutos y abre el enlace `https://TU_USUARIO.github.io/TU_REPOSITORIO/` desde tu teléfono o computadora: aparecerá automáticamente la ventana para instalar la app.
