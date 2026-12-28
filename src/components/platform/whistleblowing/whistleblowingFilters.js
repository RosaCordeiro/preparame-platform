const STATUS_LABELS = { OPEN: "Aberto", RESOLVED: "Resolvido" };

function normalize(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function localDay(value) {
  const date = new Date(value);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function filterCategories(categories, { name, status }) {
  const search = normalize(name);

  return categories.filter(
    (category) =>
      (!search || normalize(category.name).includes(search)) &&
      (!status || category.status === status)
  );
}

function filterReports(
  reports,
  { author, companyId, categoryId, status, from, to }
) {
  const search = normalize(author);

  return reports.filter((report) => {
    const day = localDay(report.createdAt);

    return (
      (!search || normalize(report.author.name).includes(search)) &&
      (!companyId || report.company.id === companyId) &&
      (!categoryId || report.category.id === categoryId) &&
      (!status || report.status === status) &&
      (!from || day >= from) &&
      (!to || day <= to)
    );
  });
}

// Opcoes de um filtro tiradas dos proprios registros, sem repetir.
function optionsFrom(reports, key) {
  const names = new Map();
  reports.forEach((report) => names.set(report[key].id, report[key].name));

  return Array.from(names, ([value, label]) => ({
    value,
    label: label || "Sem nome",
  })).sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
}

// Totais por categoria, da maior para a menor.
function totalsByCategory(reports) {
  const totals = new Map();

  reports.forEach(({ category, status }) => {
    const item = totals.get(category.id) || {
      name: category.name || "Sem nome",
      open: 0,
      resolved: 0,
    };
    item[status === "RESOLVED" ? "resolved" : "open"] += 1;
    totals.set(category.id, item);
  });

  return Array.from(totals.values()).sort(
    (a, b) =>
      b.open + b.resolved - (a.open + a.resolved) ||
      a.name.localeCompare(b.name, "pt-BR")
  );
}

// Resolvidos sobre o total, somando as linhas do relatorio do RH. A API so
// devolve categorias com o minimo de registros; somar as demais exporia as
// categorias pequenas por subtracao.
function summarizeResolved(items) {
  const sum = (key) =>
    (items || []).reduce((acc, item) => acc + (Number(item[key]) || 0), 0);
  const total = sum("total");
  const resolved = sum("resolved");

  return {
    total,
    resolved,
    percent: total > 0 ? Math.round((resolved / total) * 100) : NaN,
  };
}

export {
  STATUS_LABELS,
  filterCategories,
  filterReports,
  optionsFrom,
  summarizeResolved,
  totalsByCategory,
};
