/* PEDIR PRESUPUESTO
   Junta lo que escribe la persona y abre WhatsApp del estudio con el mensaje listo.
   El tamaño es opcional: si está vacío, esa línea no se envía.
   Funciona en GitHub Pages: no hace falta servidor. */
(function () {
  const formulario = document.getElementById('presupuesto');
  if (!formulario) return;

  const TELEFONO = '34651169535';

  formulario.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!formulario.reportValidity()) return;

    const idea = formulario.idea.value.trim();
    const zona = formulario.zona.value.trim();
    let tamano = formulario.tamano.value.trim();
    if (tamano && !/cm\b/i.test(tamano)) tamano += ' cm';

    const lineas = [
      'Hola, Tattoo Reys. Me gustaría pedir un presupuesto para un tatuaje.',
      'Idea: ' + idea,
      'Zona del cuerpo: ' + zona
    ];
    if (tamano) lineas.push('Tamaño aproximado: ' + tamano);

    // encodeURIComponent guarda los acentos y los saltos de línea
    const url = 'https://wa.me/' + TELEFONO + '?text=' + encodeURIComponent(lineas.join('\n'));

    const ventana = window.open(url, '_blank');
    if (ventana) ventana.opener = null;
    else window.location.href = url;
  });
})();
