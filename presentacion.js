window.MOIO_UI = (() => {
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function patente(valor) {
    const limpia = String(valor ?? '').replace(/\s/g, '').toUpperCase();
    const mercosur = /^[A-Z]{2}[0-9]{3}[A-Z]{2}$/.test(limpia);
    const clasica = /^[A-Z]{3}[0-9]{3}$/.test(limpia);
    if (!mercosur && !clasica) return `<span class="patente-texto">${esc(valor || 'Sin patente')}</span>`;
    const texto = mercosur ? `${limpia.slice(0,2)} ${limpia.slice(2,5)} ${limpia.slice(5)}` : `${limpia.slice(0,3)} ${limpia.slice(3)}`;
    return `<span class="patente-visual ${mercosur ? 'mercosur' : 'clasica'}" role="img" aria-label="Patente ${esc(texto)}"><img src="${mercosur ? 'mercosur.png' : 'argenplate.png'}" alt=""><span>${esc(texto)}</span></span>`;
  }
  const dinero = valor => new Intl.NumberFormat('es-AR', {style:'currency', currency:'ARS'}).format(valor);
  function cuota(cantidad, precio, descuento) {
    const base = Math.round(cantidad * precio * 100) / 100;
    const rebaja = Math.round(base * descuento) / 100;
    const subtotal = Math.round((base - rebaja) * 100) / 100;
    return { base, descuento: rebaja, subtotal, recargo: 0, total: subtotal };
  }
  return {patente, dinero, cuota};
})();
