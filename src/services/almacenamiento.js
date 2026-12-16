function leer(almacen, clave, valorPorDefecto) {
  try {
    const texto = almacen.getItem(clave);
    return texto ? JSON.parse(texto) : valorPorDefecto;
  } catch {
    return valorPorDefecto;
  }
}

export function leerSesionNavegador(clave, valorPorDefecto) {
  return leer(sessionStorage, clave, valorPorDefecto);
}

export function guardarSesionNavegador(clave, valor) {
  sessionStorage.setItem(clave, JSON.stringify(valor));
}
