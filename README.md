# Proyect_pront

Landing page analítica inspirada en el diseño de referencia para visualizar cobertura oncológica en Perú usando datos abiertos.

## Cómo ejecutar

Como es una app estática, puedes abrir `index.html` directamente o levantar un servidor simple:

```bash
python -m http.server 5173
```

Luego abre `http://localhost:5173`.

## Qué incluye

- Hero estilo landing moderno con KPIs.
- Gráfico de barras para comparación anual 2022-2023.
- Gráfico doughnut por tipo de cáncer (muestra demostrativa).
- Ranking de regiones.
- Intento de conexión al portal de Datos Abiertos del Perú (CKAN API) y fallback local.
