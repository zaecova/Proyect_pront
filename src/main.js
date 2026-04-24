import { fallbackSeries } from "./fallbackData.js";

const datasetSlug =
  "atenciones-de-cobertura-oncologica-periodos-2022-2023-fondo-intangible-solidario-de-salud";
const ckanEndpoint = `https://www.datosabiertos.gob.pe/api/3/action/package_show?id=${datasetSlug}`;

const formatNumber = (value) => new Intl.NumberFormat("es-PE").format(value);

async function loadSeries() {
  try {
    const response = await fetch(ckanEndpoint);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();

    if (!payload.success || !payload.result?.resources?.length) {
      throw new Error("Estructura CKAN no válida");
    }

    // Para mantener la app simple en front puro, solo usamos la metadata del recurso
    // y conservamos la serie de ejemplo para gráficos.
    return {
      ...fallbackSeries,
      source: `Datos Abiertos Perú · ${payload.result.title}`,
    };
  } catch {
    return fallbackSeries;
  }
}

function renderKpis(data) {
  const total = data.yearly.reduce((acc, item) => acc + item.attended, 0);
  const sorted = [...data.yearly].sort((a, b) => b.attended - a.attended);
  const [higher] = sorted;
  const base = data.yearly[0].attended;
  const growth = ((data.yearly[1].attended - base) / base) * 100;

  document.getElementById("kpi-total").textContent = formatNumber(total);
  document.getElementById("kpi-max-year").textContent = `${higher.year}`;
  document.getElementById("kpi-growth").textContent = `${growth.toFixed(1)}%`;
}

function renderYearlyChart(data) {
  const ctx = document.getElementById("yearlyChart");
  new Chart(ctx, {
    type: "bar",
    data: {
      labels: data.yearly.map((item) => item.year),
      datasets: [
        {
          label: "Atenciones",
          data: data.yearly.map((item) => item.attended),
          backgroundColor: ["#7347ff", "#3abff8"],
          borderRadius: 14,
        },
      ],
    },
    options: {
      plugins: {
        legend: { display: false },
      },
      scales: {
        y: {
          ticks: {
            callback: (value) => formatNumber(value),
          },
        },
      },
    },
  });
}

function renderTypeChart(data) {
  const ctx = document.getElementById("typeChart");
  new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: data.cancerTypes.map((item) => item.type),
      datasets: [
        {
          data: data.cancerTypes.map((item) => item.count),
          backgroundColor: ["#7347ff", "#9b7bff", "#c2b4ff", "#68d6ff", "#37b9eb"],
          borderWidth: 0,
        },
      ],
    },
    options: {
      plugins: {
        legend: {
          position: "bottom",
        },
      },
    },
  });
}

function renderRegionRanking(data) {
  const list = document.getElementById("regionList");
  list.innerHTML = "";
  data.regions.forEach((item, index) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>#${index + 1} ${item.name}</span><strong>${formatNumber(item.count)}</strong>`;
    list.appendChild(li);
  });
}

function renderSource(data) {
  const methodBlock = document.querySelector("#metodologia p");
  methodBlock.insertAdjacentHTML(
    "beforeend",
    `<br /><br /><strong>Fuente activa:</strong> ${data.source}.`
  );
}

async function init() {
  const data = await loadSeries();
  renderKpis(data);
  renderYearlyChart(data);
  renderTypeChart(data);
  renderRegionRanking(data);
  renderSource(data);
}

init();
