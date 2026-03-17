# Desafío Técnico: Tabla de Movimientos Bancarios

Este proyecto es una implementación de un módulo de historial de transacciones, diseñado para operadores internos de un banco digital. La aplicación permite revisar, filtrar, paginar y exportar los movimientos de las cuentas de los clientes.

Fue desarrollado como parte de un desafío técnico, cumpliendo con todos los requisitos funcionales, técnicos y bonus especificados.

## 🚀 Cómo Ejecutar el Proyecto

1.  **Instalar dependencias:**
    ```bash
    npm install
    ```
2.  **Iniciar el servidor de desarrollo:**
    ```bash
    npm run dev
    ```
La aplicación estará disponible en `http://localhost:5173` (o el puerto que Vite asigne).

---

## ✅ Funcionalidades Implementadas

### Tabla Principal
- **Visualización Completa:** Muestra columnas para fecha, descripción, tipo, estado, monto (formateado por moneda) y cuenta de origen.
- **Estilos Condicionales:** Las filas de tipo `debit` (débito) se marcan en rojo, `credit` (crédito) en verde, y las transacciones con estado `failed` (fallido) tienen un estilo visual distintivo para una rápida identificación.
- **Formato de Moneda Inteligente:** Usa `Intl.NumberFormat` para mostrar los montos de forma correcta según la moneda (USD, EUR, CLP, BTC).

### Filtros Avanzados y Búsqueda
- **Filtrado Múltiple:** Permite filtrar transacciones por rango de fechas, tipo, estado, moneda y rango de montos.
- **Búsqueda por Descripción:** Incluye un campo de búsqueda de texto libre con un "debounce" de 300ms para optimizar el rendimiento.
- **Sincronización con URL:** Todos los filtros activos se reflejan en los parámetros de la URL, permitiendo compartir y guardar vistas específicas.
- **Limpieza de Filtros:** Un botón para limpiar todos los filtros y volver al estado inicial.

### Paginación y Carga de Datos
- **Paginación Server-Side (Simulada):** La paginación se maneja de forma eficiente, solicitando solo los datos de la página actual al "servidor".
- **Tamaño de Página Configurable:** El usuario puede elegir ver 10, 25 o 50 resultados por página.
- **Experiencia de Usuario (UX) Mejorada:**
    - **Skeleton Loaders:** Se muestra una estructura de tabla "esqueleto" mientras cargan los datos, proporcionando un feedback visual inmediato.
    - **Estado de Error:** Si la carga de datos falla, se muestra un mensaje de error con la opción de reintentar.
    - **Estado Vacío:** Si una combinación de filtros no arroja resultados, se muestra un mensaje informativo.

### Exportación a CSV
- **Exportación Inteligente:** Exporta a un archivo `.csv` únicamente los registros que coinciden con los filtros activos.
- **Formato Correcto:** El nombre del archivo incluye la fecha actual (`movimientos-YYYY-MM-DD.csv`) y el contenido usa cabeceras en español y números planos para los montos.

---

## 🌟 Bonus Implementados

Este proyecto va más allá de los requisitos básicos e implementa todas las funcionalidades "bonus" sugeridas:

- **Tests Unitarios y de Integración:** Se utiliza `Vitest` para probar la lógica crítica:
    - Tests para el custom hook `useTransactions`, asegurando el manejo de estados de carga, error y reintentos.
    - Tests para las funciones de formato de moneda, cubriendo todos los casos.
- **Tooltip Informativo:** Al pasar el mouse sobre la "Cuenta Origen", un tooltip revela la "Cuenta Destino".
- **Ordenamiento por Columnas:** Permite ordenar la tabla por fecha o por monto, tanto de forma ascendente como descendente.
- **Persistencia de Preferencias:** El tamaño de página seleccionado por el usuario se guarda en `localStorage`, recordando su preferencia entre sesiones.

---

## 🛠️ Arquitectura y Decisiones Técnicas

- **Stack Tecnológico:** React y TypeScript, construido sobre Vite para un desarrollo rápido y eficiente.
- **Manejo de Estado:** Se utiliza el hook `useReducer` para una gestión de estado de filtros predecible y centralizada.
- **Custom Hooks:** Toda la lógica compleja (fetching, filtros, paginación, etc.) está encapsulada en el custom hook `useTransactions`, promoviendo la reutilización y la separación de conceptos.
- **Calidad de Código:**
    - **Tipado Fuerte:** No se utiliza `any`, garantizando la seguridad de tipos en toda la aplicación.
    - **Principios Sólidos:** El código sigue principios como la Responsabilidad Única y utiliza funciones puras donde es posible.
    - **Estructura Escalable:** El proyecto está organizado por dominio (`/transactions`), facilitando su mantenimiento y crecimiento.
