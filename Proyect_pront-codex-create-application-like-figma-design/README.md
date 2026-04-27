# Proyect_pront

Landing analítica inspirada en un diseño moderno para visualizar cobertura oncológica en Perú usando datos abiertos y reportes de demostración.

## Cómo ejecutar

La app es estática, así que puedes abrir [index.html](./index.html) directamente. Si prefieres verla con un servidor local:

```bash
python -m http.server 5173
```

Luego abre `http://localhost:5173`.

## Qué incluye

- Hero con KPIs principales.
- Gráfico de barras para comparación anual.
- Gráfico doughnut por tipo de cáncer.
- Ranking de regiones con participación porcentual.
- Tarjetas de reportes ejecutivos.
- Tabla de reporte resumido.
- Intento de conexión al portal de Datos Abiertos del Perú con fallback local.
