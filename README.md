# Gestor de Finanzas y Metas

Aplicación web local para gestionar ingresos, gastos y metas financieras. Desarrollada únicamente con HTML5, CSS3 moderno y JavaScript puro (ES6+), sin frameworks ni librerías externas.

## Estructura del proyecto

```
gestor-gastos-pro/
├── index.html    # Interfaz principal (dashboard financiero, modo oscuro, responsivo)
├── styles.css    # Estilos con CSS Grid/Flexbox, variables CSS y animaciones
├── app.js        # Lógica modular en JavaScript puro con localStorage
└── README.md     # Este archivo
```

## Cómo ejecutar

1. Abre la carpeta `gestor-gastos-pro`.
2. Haz doble clic en `index.html` para abrirla en cualquier navegador moderno.
3. Opcionalmente, sirve con un servidor local simple, por ejemplo con Python:

   ```bash
   python -m http.server 8000
   ```

   Luego visita `http://localhost:8000`.

## Funcionalidades

- Panel superior con 3 tarjetas dinámicas: Balance Total, Ingresos del Mes y Gastos del Mes.
- Formulario para registrar movimientos (descripción, monto en COP, tipo, categoría y fecha).
- Filtro por categoría, filtro por tipo (Todos / Ingresos / Gastos) y buscador en tiempo real.
- Gráfico de anillo (`<canvas>`) con la distribución de gastos por categoría en tiempo real.
- Exportar registros a CSV y exportar/importar copia de seguridad en JSON.
- Datos de ejemplo precargados si `localStorage` está vacío.

## Almacenamiento

Todos los datos se guardan en el `localStorage` del navegador. No se requiere backend ni base de datos.

## Requisitos

Navegador moderno que soporte ES6+, `<canvas>` y `localStorage`.
