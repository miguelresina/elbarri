// Comprobación previa: ¿puede este dispositivo con el juego? Si no, error con un mensaje claro.

export function comprobarDispositivo() {
  if (typeof document === 'undefined') return null;
  const lienzo = document.createElement('canvas');
  let gl = null;
  try { gl = lienzo.getContext('webgl2'); } catch { /* sin WebGL */ }
  if (!gl) {
    throw new Error('Este dispositivo o navegador no puede mover el juego: necesita gráficos WebGL 2 '
      + '(iPhone o iPad con iOS 15 o posterior; Android con Chrome reciente). Si los tiene, puede que estén desactivados o que falte memoria: cierra otras pestañas y recarga.');
  }
  const datos = { capas: gl.getParameter(gl.MAX_ARRAY_TEXTURE_LAYERS), textura: gl.getParameter(gl.MAX_TEXTURE_SIZE) };
  const ext = gl.getExtension('WEBGL_lose_context');
  if (ext) ext.loseContext(); // no ocupar uno de los pocos contextos que permite el móvil
  if (datos.capas < 256 || datos.textura < 1024) {
    throw new Error('La tarjeta gráfica de este dispositivo se queda corta para el juego (texturas demasiado pequeñas).');
  }
  return datos;
}
