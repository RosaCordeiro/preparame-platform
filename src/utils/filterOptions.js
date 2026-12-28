/* Cidade e estado podem vir como texto ou como `{"label":"X","value":"X"}`. */
function plainValue(value) {
  if (typeof value !== "string" || !value.startsWith("{")) {
    return value;
  }

  try {
    return JSON.parse(value).value || value;
  } catch (error) {
    return value;
  }
}

/* Valores distintos de um campo, em ordem alfabética, para montar o filtro. */
function uniqueOptions(rows, field) {
  const values = (rows || []).map((row) => plainValue(row[field]));

  return [...new Set(values.filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, "pt-BR")
  );
}

export { uniqueOptions };
