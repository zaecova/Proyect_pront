const formatNumber = (value) => new Intl.NumberFormat("es-PE").format(value);
const formatCurrency = (value) =>
  new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN", maximumFractionDigits: 0 }).format(value);

function getPeriodLabel(period) {
  const year = period.slice(0, 4);
  const month = period.slice(4, 6);
  return `${month}/${year}`;
}

function normalizeText(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const peruRegions = [
  "Amazonas",
  "Áncash",
  "Apurímac",
  "Arequipa",
  "Ayacucho",
  "Cajamarca",
  "Callao",
  "Cusco",
  "Huancavelica",
  "Huánuco",
  "Ica",
  "Junín",
  "La Libertad",
  "Lambayeque",
  "Lima",
  "Loreto",
  "Madre de Dios",
  "Moquegua",
  "Pasco",
  "Piura",
  "Puno",
  "San Martín",
  "Tacna",
  "Tumbes",
  "Ucayali"
];

const whoCancerFactSheet = {
  updatedAt: "16 de abril de 2026",
  overview:
    "El cancer es un termino generico para un amplio grupo de enfermedades que pueden afectar a cualquier parte del organismo. Se caracteriza por la multiplicacion rapida de celulas anormales y su posible propagacion a otros organos, proceso llamado metastasis.",
  keyFigures: [
    "En 2020 se atribuyeron al cancer casi 10 millones de defunciones, aproximadamente una de cada seis muertes.",
    "En 2022 tambien se atribuyeron al cancer casi 10 millones de defunciones en el mundo.",
    "Cada ano cerca de 400 000 ninos enferman de cancer."
  ],
  commonCancers:
    "Los canceres mas comunes en 2022 por nuevos casos fueron pulmon, mama, colorrectal, prostata, piel no melanoma y gastrico.",
  leadingDeaths:
    "Los tipos de cancer que causaron mas muertes en 2022 fueron pulmon, colorrectal, hepatica, mama y gastrico.",
  riskFactors:
    "Los principales factores de riesgo incluyen consumo de tabaco, consumo de alcohol, alimentacion poco saludable, inactividad fisica, indice de masa corporal elevado, baja ingesta de frutas y verduras y contaminacion del aire.",
  infections:
    "Las infecciones carcinogenas, como papilomavirus humanos, hepatitis B, hepatitis C, Helicobacter pylori y virus de Epstein-Barr, tambien contribuyen a una parte importante de los casos.",
  prevention:
    "La OMS recomienda no consumir tabaco, mantener un peso saludable, seguir una alimentacion con frutas y hortalizas, hacer actividad fisica, reducir el alcohol, vacunarse contra VPH y hepatitis B cuando corresponda, protegerse de la radiacion ultravioleta y reducir la exposicion a la contaminacion del aire.",
  earlyDetection:
    "La deteccion precoz combina diagnostico temprano y tamizaje. Si el cancer se detecta y se trata a tiempo, aumentan las probabilidades de supervivencia y se reduce la morbilidad.",
  treatment:
    "El tratamiento depende del tipo de cancer e incluye cirugia, radioterapia y terapia sistemica como quimioterapia, hormonoterapia y terapias dirigidas."
};

function calculateMetrics(data) {
  const total = data.rowsTotal;
  const observedYearly = Object.entries(
    data.monthly.reduce((accumulator, item) => {
      const year = item.period.slice(0, 4);
      accumulator[year] = (accumulator[year] || 0) + item.count;
      return accumulator;
    }, {})
  )
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => b.count - a.count);

  const topYear = observedYearly[0];
  const topRegions = data.regions.slice(0, 5);
  const topRegion = topRegions[0];
  const topDiagnosis = data.diagnoses[0];
  const avgMonthly = total / data.monthly.length;
  const regionalGap = topRegions[0].count - topRegions[topRegions.length - 1].count;
  const topMonth = [...data.monthly].sort((a, b) => b.count - a.count)[0];
  const totalAmount = data.yearly.reduce((sum, item) => sum + item.amount, 0);

  return {
    total,
    topYear,
    topRegions,
    topRegion,
    topDiagnosis,
    avgMonthly,
    regionalGap,
    topMonth,
    totalAmount
  };
}

function renderKpis(metrics) {
  document.getElementById("kpi-total").textContent = formatNumber(metrics.total);
  document.getElementById("kpi-total-detail").textContent = `Total exacto de atenciones: ${formatNumber(metrics.total)} casos.`;
  document.getElementById("kpi-max-year").textContent = `${metrics.topYear.year}`;
  document.getElementById("kpi-max-year-detail").textContent =
    `${formatNumber(metrics.topYear.count)} atenciones registradas en ${metrics.topYear.year}.`;
}

function renderYearlyChart(data) {
  if (typeof Chart === "undefined") {
    return;
  }

  const ctx = document.getElementById("yearlyChart");
  new Chart(ctx, {
    type: "bar",
    data: {
      labels: data.yearly.map((item) => item.year),
      datasets: [
        {
          label: "Atenciones",
          data: data.yearly.map((item) => item.count),
          backgroundColor: ["#6e4358", "#a98a5d", "#44505f", "#5d4b68", "#7f5c67"],
          borderRadius: 18,
          maxBarThickness: 72
        }
      ]
    },
    options: {
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: "#b9aebe" }
        },
        y: {
          ticks: {
            color: "#b9aebe",
            callback: (value) => formatNumber(value)
          }
        }
      }
    }
  });
}

function renderDiagnosisChart(data) {
  if (typeof Chart === "undefined") {
    return;
  }

  const ctx = document.getElementById("typeChart");
  new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: data.diagnoses.map((item) => item.name),
      datasets: [
        {
          data: data.diagnoses.map((item) => item.count),
          backgroundColor: ["#6e4358", "#a98a5d", "#44505f", "#5d4b68", "#7f5c67", "#4f6074", "#8c6a7c"],
          borderWidth: 0
        }
      ]
    },
    options: {
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: "#d0c5d4" }
        }
      }
    }
  });
}

function renderServiceChart(data) {
  if (typeof Chart === "undefined") {
    return;
  }

  const ctx = document.getElementById("serviceChart");
  new Chart(ctx, {
    type: "bar",
    data: {
      labels: data.services.map((item) => item.name),
      datasets: [
        {
          label: "Atenciones por servicio",
          data: data.services.map((item) => item.count),
          backgroundColor: "#44505f",
          borderRadius: 12
        }
      ]
    },
    options: {
      indexAxis: "y",
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          ticks: {
            color: "#b9aebe",
            callback: (value) => formatNumber(value)
          }
        },
        y: {
          ticks: { color: "#d0c5d4" }
        }
      }
    }
  });
}

function renderSexChart(data) {
  if (typeof Chart === "undefined") {
    return;
  }

  const ctx = document.getElementById("sexChart");
  new Chart(ctx, {
    type: "pie",
    data: {
      labels: data.sexes.map((item) => item.name),
      datasets: [
        {
          data: data.sexes.map((item) => item.count),
          backgroundColor: ["#7f5c67", "#4f6074"],
          borderWidth: 0
        }
      ]
    },
    options: {
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: "#d0c5d4" }
        }
      }
    }
  });
}

function renderExpandedHighlights(metrics) {
  const block = document.getElementById("datasetHighlights");
  block.innerHTML = `
    <article class="highlight-card">
      <span>Mes pico</span>
      <strong>${getPeriodLabel(metrics.topMonth.period)}</strong>
      <p>${formatNumber(metrics.topMonth.count)} atenciones registradas.</p>
    </article>
    <article class="highlight-card">
      <span>Diagnostico principal</span>
      <strong>${metrics.topDiagnosis.name}</strong>
      <p>${formatNumber(metrics.topDiagnosis.count)} atenciones acumuladas.</p>
    </article>
    <article class="highlight-card">
      <span>Region principal</span>
      <strong>${metrics.topRegion.name}</strong>
      <p>${formatNumber(metrics.topRegion.count)} registros observados.</p>
    </article>
    <article class="highlight-card">
      <span>Brecha territorial</span>
      <strong>${formatNumber(metrics.regionalGap)}</strong>
      <p>Diferencia entre la primera y la quinta region del ranking.</p>
    </article>
    <article class="highlight-card">
      <span>Promedio mensual</span>
      <strong>${formatNumber(Math.round(metrics.avgMonthly))}</strong>
      <p>Atenciones promedio por mes en la serie consolidada.</p>
    </article>
    <article class="highlight-card">
      <span>Monto bruto total</span>
      <strong>${formatCurrency(metrics.totalAmount)}</strong>
      <p>Suma total estimada del monto bruto de los registros analizados.</p>
    </article>
  `;
}

function renderRegionRanking(data) {
  const list = document.getElementById("regionList");
  if (!list) {
    return;
  }

  list.innerHTML = "";
  const topRegions = data.regions.slice(0, 5);
  const totalRegions = topRegions.reduce((sum, item) => sum + item.count, 0);

  topRegions.forEach((item, index) => {
    const share = totalRegions > 0 ? (item.count / totalRegions) * 100 : 0;
    const li = document.createElement("li");
    li.innerHTML = `
      <div>
        <span class="rank-list__region">#${index + 1} ${item.name}</span>
        <small>${item.status}</small>
      </div>
      <strong>${formatNumber(item.count)} · ${share.toFixed(1)}%</strong>
    `;
    list.appendChild(li);
  });
}

function renderRegionInsight(data, metrics) {
  const regionSelect = document.getElementById("regionSelect");
  const diagnosisSelect = document.getElementById("diagnosisSelect");
  const serviceSelect = document.getElementById("serviceSelect");
  const summary = document.getElementById("regionInsightSummary");
  const year2022 = document.getElementById("year2022");
  const year2023 = document.getElementById("year2023");

  if (!regionSelect || !diagnosisSelect || !serviceSelect || !summary || !year2022 || !year2023) {
    return;
  }

  const normalizedRegions = new Map(
    data.regions.map((region) => [normalizeText(region.name.replace("R. ", "")), region])
  );

  const observedYearly = Object.entries(
    data.monthly.reduce((accumulator, item) => {
      const year = item.period.slice(0, 4);
      accumulator[year] = (accumulator[year] || 0) + item.count;
      return accumulator;
    }, {})
  ).map(([year, count]) => ({ year, count }));

  const totalObservedCases = observedYearly.reduce((sum, item) => sum + item.count, 0);
  const totalObservedAmount = metrics.totalAmount;

  regionSelect.innerHTML = [`<option value="Todos">Todos</option>`]
    .concat(
      peruRegions.map((region) => `<option value="${region}"${region === "Lima" ? " selected" : ""}>${region}</option>`)
    )
    .join("");

  diagnosisSelect.innerHTML = [`<option value="Todos">Todos</option>`]
    .concat(data.diagnoses.map((diagnosis) => `<option value="${diagnosis.name}">${diagnosis.name}</option>`))
    .join("");

  serviceSelect.innerHTML = [`<option value="Todos">Todos</option>`]
    .concat(data.services.map((service) => `<option value="${service.name}">${service.name}</option>`))
    .join("");

  const updateSummary = () => {
    const selectedYears = [];
    if (year2022.checked) {
      selectedYears.push("2022");
    }
    if (year2023.checked) {
      selectedYears.push("2023");
    }

    if (selectedYears.length === 0) {
      summary.innerHTML = `
        <article class="insight-card">
          <span>Años observados</span>
          <strong>Selecciona al menos un año</strong>
          <p>Activa 2022, 2023 o ambos para generar la consulta.</p>
        </article>
      `;
      return;
    }

    const selectedRegion = regionSelect.value;
    const selectedDiagnosis = diagnosisSelect.value;
    const selectedService = serviceSelect.value;
    const regionData =
      selectedRegion === "Todos" ? null : normalizedRegions.get(normalizeText(selectedRegion));
    const diagnosisData =
      selectedDiagnosis === "Todos" ? null : data.diagnoses.find((item) => item.name === selectedDiagnosis);
    const serviceData =
      selectedService === "Todos" ? null : data.services.find((item) => item.name === selectedService);
    const selectedYearCases = observedYearly
      .filter((item) => selectedYears.includes(item.year))
      .reduce((sum, item) => sum + item.count, 0);
    const yearShare = totalObservedCases > 0 ? selectedYearCases / totalObservedCases : 0;
    const regionCases = selectedRegion === "Todos" ? metrics.total : regionData ? regionData.count : 0;
    const diagnosisShare = selectedDiagnosis === "Todos" ? 1 : diagnosisData ? diagnosisData.count / metrics.total : 0;
    const serviceShare = selectedService === "Todos" ? 1 : serviceData ? serviceData.count / metrics.total : 0;
    const estimatedCases = Math.round(regionCases * diagnosisShare * serviceShare * yearShare);
    const estimatedAmount = totalObservedCases > 0 ? (totalObservedAmount * estimatedCases) / totalObservedCases : 0;
    const regionLabel = selectedRegion === "Todos" ? "Todas las regiones" : selectedRegion;
    const regionDetail =
      selectedRegion === "Todos"
        ? "Vista consolidada de todas las regiones disponibles."
        : regionData
          ? regionData.status
          : "Sin dato específico en el consolidado actual.";
    const diagnosisDetail =
      selectedDiagnosis === "Todos"
        ? "Se considera el conjunto completo de diagnósticos observados."
        : "Participación diagnóstica aplicada al conjunto observado.";
    const serviceLabel = selectedService === "Todos" ? "Todos los servicios" : selectedService;
    const serviceDetail =
      selectedService === "Todos"
        ? "Se consideran todos los tipos de atención por servicio del consolidado."
        : serviceData
          ? `${formatNumber(serviceData.count)} atenciones registradas en este servicio.`
          : "Servicio referencial dentro del consolidado.";

    summary.innerHTML = `
      <article class="insight-card">
        <span>Años seleccionados</span>
        <strong>${selectedYears.join(" + ")}</strong>
        <p>Consulta basada en los años observados marcados.</p>
      </article>
      <article class="insight-card">
        <span>Región seleccionada</span>
        <strong>${regionLabel}</strong>
        <p>${regionDetail}</p>
      </article>
      <article class="insight-card">
        <span>Tipo de cáncer</span>
        <strong>${selectedDiagnosis}</strong>
        <p>${diagnosisDetail}</p>
      </article>
      <article class="insight-card">
        <span>Tipo de atención por servicio</span>
        <strong>${serviceLabel}</strong>
        <p>${serviceDetail}</p>
      </article>
      <article class="insight-card">
        <span>Cantidad de casos</span>
        <strong>${formatNumber(estimatedCases)}</strong>
        <p>Estimación referencial considerando región, diagnóstico y años seleccionados.</p>
      </article>
      <article class="insight-card">
        <span>Gastos generados</span>
        <strong>${formatCurrency(estimatedAmount)}</strong>
        <p>Estimación proporcional basada en el monto bruto total del consolidado.</p>
      </article>
    `;
  };

  regionSelect.addEventListener("change", updateSummary);
  diagnosisSelect.addEventListener("change", updateSummary);
  serviceSelect.addEventListener("change", updateSummary);
  year2022.addEventListener("change", updateSummary);
  year2023.addEventListener("change", updateSummary);
  updateSummary();
}

function renderSource(data) {
  const methodBlock = document.querySelector("#metodologia p");
  methodBlock.insertAdjacentHTML("beforeend", `<br /><br /><strong>Fuente activa:</strong> ${data.source}.`);
}

function buildConversationalWhoReply(question) {
  const normalized = normalizeText(question);

  if (
    normalized.includes("resumen") ||
    normalized.includes("explicame") ||
    normalized.includes("de forma simple") ||
    normalized.includes("facil")
  ) {
    return `Resumen breve OMS: ${whoCancerFactSheet.overview} Los factores de riesgo mas importantes incluyen tabaco, alcohol, mala alimentacion, inactividad fisica y contaminacion del aire. La OMS tambien destaca que muchos casos pueden prevenirse y que la deteccion precoz mejora la posibilidad de tratamiento oportuno.`;
  }

  if (normalized.includes("presentacion") || normalized.includes("exposicion")) {
    return "Para una presentacion corta: el cancer es una de las principales causas de muerte en el mundo; los tipos mas comunes incluyen pulmon, mama, colorrectal y prostata; muchos casos pueden prevenirse reduciendo factores de riesgo; y la deteccion precoz mejora la supervivencia.";
  }

  if (normalized.includes("tengo dudas") || normalized.includes("quiero entender") || normalized.includes("no entiendo")) {
    return "Puedo explicartelo de forma simple. Segun la OMS, el cancer ocurre cuando celulas anormales se multiplican sin control y pueden propagarse a otras partes del cuerpo. Si quieres, preguntame por prevencion, factores de riesgo, deteccion precoz o tipos mas comunes.";
  }

  if (normalized.includes("que es el cancer") || normalized.includes("que es cancer") || normalized.includes("cancer segun la oms")) {
    return whoCancerFactSheet.overview;
  }

  if (normalized.includes("factores de riesgo") || normalized.includes("riesgo") || normalized.includes("causas")) {
    return `${whoCancerFactSheet.riskFactors} ${whoCancerFactSheet.infections}`;
  }

  if (normalized.includes("preven") || normalized.includes("evitar")) {
    return `${whoCancerFactSheet.prevention} Ademas, la OMS indica que cerca del 38 % de los casos podrian evitarse con prevencion basada en evidencia.`;
  }

  if (
    normalized.includes("como cuidarme") ||
    normalized.includes("como puedo cuidarme") ||
    normalized.includes("que puedo hacer para cuidarme") ||
    normalized.includes("habitos saludables")
  ) {
    return `Para cuidarte mejor, la OMS recomienda lo siguiente: ${whoCancerFactSheet.prevention}`;
  }

  if (normalized.includes("deteccion") || normalized.includes("diagnostico precoz") || normalized.includes("tamizaje")) {
    return whoCancerFactSheet.earlyDetection;
  }

  if (normalized.includes("comunes") || normalized.includes("tipos de cancer")) {
    return whoCancerFactSheet.commonCancers;
  }

  if (normalized.includes("muertes") || normalized.includes("fallecimientos") || normalized.includes("mortalidad")) {
    return whoCancerFactSheet.leadingDeaths;
  }

  if (normalized.includes("ninos") || normalized.includes("infantil")) {
    return "Segun la OMS, cada ano cerca de 400 000 ninos enferman de cancer.";
  }

  if (normalized.includes("cifras") || normalized.includes("datos") || normalized.includes("cuantos casos")) {
    return whoCancerFactSheet.keyFigures.join(" ");
  }

  if (normalized.includes("tratamiento") || normalized.includes("tratar")) {
    return whoCancerFactSheet.treatment;
  }

  if (normalized.includes("por que") || normalized.includes("porque ocurre")) {
    return "La OMS explica que el cancer aparece cuando celulas normales se transforman en celulas tumorales por la interaccion entre factores geneticos y agentes externos fisicos, quimicos y biologicos. El riesgo tambien aumenta con la edad por la exposicion acumulada a factores de riesgo.";
  }

  if (normalized.includes("oms") || normalized.includes("fuente") || normalized.includes("actualizado")) {
    return `La base usada por este chatbot es la ficha oficial de la OMS sobre cancer, actualizada el ${whoCancerFactSheet.updatedAt}.`;
  }

  return "Puedo ayudarte con preguntas sobre que es el cancer, factores de riesgo, prevencion, deteccion precoz, tipos de cancer mas comunes, mortalidad, tratamiento o con resumenes simples de la OMS.";
}

function appendChatMessage(role, message) {
  const messages = document.getElementById("chatbotMessages");
  const item = document.createElement("article");
  item.className = `chatbot-message chatbot-message--${role}`;
  item.innerHTML = `
    <strong>${role === "bot" ? "Asistente" : "Tu"}</strong>
    <span>${message}</span>
  `;
  messages.appendChild(item);
  messages.scrollTop = messages.scrollHeight;
}

function initChatbot() {
  const form = document.getElementById("chatbotForm");
  const input = document.getElementById("chatbotInput");
  const chips = document.querySelectorAll(".chatbot-chip");

  if (!form || !input) {
    return;
  }

  appendChatMessage(
    "bot",
    `Hola. Soy el asistente informativo basado en la OMS. Respondo usando la ficha sobre cancer actualizada el ${whoCancerFactSheet.updatedAt}. Puedes preguntarme por prevencion, factores de riesgo, canceres mas comunes o deteccion precoz.`
  );

  const submitQuestion = (question) => {
    const trimmed = question.trim();
    if (!trimmed) {
      return;
    }
    appendChatMessage("user", trimmed);
    appendChatMessage("bot", buildConversationalWhoReply(trimmed));
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitQuestion(input.value);
    input.value = "";
  });

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      submitQuestion(chip.dataset.question || chip.textContent || "");
    });
  });
}

function init() {
  const data = window.fallbackSeries;
  if (!data) {
    return;
  }

  const metrics = calculateMetrics(data);
  renderKpis(metrics);
  renderYearlyChart(data);
  renderDiagnosisChart(data);
  renderServiceChart(data);
  renderSexChart(data);
  renderExpandedHighlights(metrics);
  renderRegionRanking(data);
  renderRegionInsight(data, metrics);
  renderSource(data);
  initChatbot();
}

init();
