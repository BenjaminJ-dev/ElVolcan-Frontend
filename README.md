# Frontend — Distribuidora de Gas El Volcán

Interfaz React para consultar cilindros de gas, comprar y seguir pedidos y operar funciones administrativas. Consume la API REST del proyecto backend.

Repositorio: <https://github.com/BenjaminJ-dev/ElVolcan-Frontend>.

## Tecnologías y requisitos

React 19, Vite 8, React Router, Axios, React Bootstrap y Vitest. Se requiere Node.js compatible con Vite 8 (probado con Node 24), npm y el backend iniciado en 127.0.0.1:8080.

## Instalación y comandos

Desde la raíz de este proyecto:

```powershell
npm ci
npm run dev
npm test
npm run build
```

La interfaz de desarrollo abre en http://localhost:5173. `npm run build` genera `dist/`; `npm run preview` permite revisar la compilación. Copie `.env.example` a `.env.local` para cambiar `VITE_API_URL`; el valor predeterminado en `src/services/clienteApi.js` es `http://localhost:8080/api/v1`. El backend permite CORS desde http://localhost:5173. Las variables Vite son visibles en el navegador: no ponga secretos allí.

Las dos pruebas de integración con API real se omiten en `npm test`. Para ejecutarlas contra una H2 aislada, inicie ese backend de prueba y configure `RUN_REAL_API=1`, `TEST_ADMIN_PASSWORD` y `TEST_OPERADOR_PASSWORD` solo en la terminal que ejecuta Vitest. Estas variables no llevan el prefijo `VITE_` y no deben guardarse en archivos versionados. Si faltan las contraseñas al activar la prueba real, la prueba informa qué variables faltan sin imprimir sus valores.

## Funciones por rol

| Rol | Funciones |
| --- | --- |
| Visitante | Inicio, catálogo, registro, inicio de sesión y preparación del carrito. Debe iniciar sesión como cliente para confirmar. |
| Cliente | Crear pedido, consultar pedidos propios y cancelar pedidos o líneas pendientes. |
| Operador | Consultar y avanzar pedidos, cancelar pendientes, ver inventario, reponer o ajustar stock y consultar movimientos manuales. |
| Administrador | Indicadores, gestión de productos y usuarios, consulta de pedidos, inventario, reposición, ajuste y movimientos. |

El backend verifica los permisos. Al recargar, la sesión se valida con `/auth/me`; Axios intenta renovar un access token vencido. Tras iniciar sesión, la aplicación vuelve a la ruta que se había solicitado solo si el rol puede acceder a ella; en caso contrario lleva al panel propio del rol. El carrito temporal usa `sessionStorage`.

## Estructura

- `src/pages/`: pantallas por rol.
- `src/components/`: formularios, tablas, carrito y acceso.
- `src/services/`: Axios y adaptadores de API.
- `src/context/` y `src/hooks/`: sesión, carrito y lógica compartida.
- `src/assets/` y `src/styles/`: recursos y estilos.
- `src/**/*.test.*`: pruebas Vitest.
