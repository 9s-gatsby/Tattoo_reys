/* Se carga en el <head>, antes de pintar la página.
   Marca la página para que la portada entre con su animación y para que las
   animaciones al bajar estén listas. Si algo falla, a los pocos segundos
   todo se muestra igualmente (m-enter-done y mo-safe). */
document.documentElement.classList.add('m-enter');
setTimeout(() => document.documentElement.classList.add('m-enter-done'), 700);

document.documentElement.classList.add('mo-js');
setTimeout(() => document.documentElement.classList.add('mo-safe'), 2500);
