(() => {
  let tema=parent.document.documentElement.dataset.theme || 'dark';
  const aplicar = valor => {
    tema = valor;
    document.documentElement.dataset.theme = tema;
    document.documentElement.style.colorScheme = tema;
  };
  aplicar(tema);
  window.MOIO_TEMA = {
    enlazar(boton) {
      const actualizar = () => {
        boton.textContent = tema === 'dark' ? 'Modo claro' : 'Modo oscuro';
        boton.setAttribute('aria-label', `Cambiar a ${boton.textContent.toLowerCase()}`);
        boton.title = boton.getAttribute('aria-label');
      };
      actualizar();
      boton.addEventListener('click', () => {
        aplicar(tema === 'dark' ? 'light' : 'dark');
        
        actualizar();
      });
    }
  };
})();
