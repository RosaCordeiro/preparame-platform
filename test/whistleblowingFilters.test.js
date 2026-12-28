/* Filtros e totais do canal no Admin. Roda com `node`, sem runner. */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const babel = require("@babel/core");

const { code } = babel.transformSync(
  fs.readFileSync(
    path.join(
      __dirname,
      "../src/components/platform/whistleblowing/whistleblowingFilters.js"
    ),
    "utf8"
  ),
  {
    babelrc: false,
    configFile: false,
    plugins: [require.resolve("@babel/plugin-transform-modules-commonjs")],
  }
);
const api = {};
new Function("exports", code)(api);

function report(id, author, company, category, status, createdAt) {
  return {
    id,
    author: { id: author, name: author },
    company: { id: company, name: company },
    category: { id: category, name: category },
    status,
    createdAt,
  };
}

// Datas sem fuso: valem na hora local de quem roda.
const reports = [
  report(1, "João", "A", "Assédio", "OPEN", "2026-12-01T00:10:00"),
  report(2, "Maria", "A", "Assédio", "RESOLVED", "2026-12-10T12:00:00"),
  report(3, "Maria", "B", "Fraude", "OPEN", "2026-12-20T23:50:00"),
];
const ids = (filters) =>
  api.filterReports(reports, filters).map((item) => item.id);

const tests = {
  "sem filtro devolve tudo": () => assert.deepStrictEqual(ids({}), [1, 2, 3]),
  "autor ignora acento e maiuscula": () =>
    assert.deepStrictEqual(ids({ author: " joao " }), [1]),
  "empresa, categoria e status combinam": () => {
    assert.deepStrictEqual(ids({ companyId: "A" }), [1, 2]);
    assert.deepStrictEqual(ids({ categoryId: "Fraude" }), [3]);
    assert.deepStrictEqual(ids({ companyId: "A", status: "OPEN" }), [1]);
  },
  "periodo inclui o primeiro e o ultimo dia": () => {
    assert.deepStrictEqual(ids({ from: "2026-12-01", to: "2026-12-20" }), [1, 2, 3]);
    assert.deepStrictEqual(ids({ from: "2026-12-02", to: "2026-12-19" }), [2]);
  },
  "totais por categoria separam aberto e resolvido": () =>
    assert.deepStrictEqual(api.totalsByCategory(reports), [
      { name: "Assédio", open: 1, resolved: 1 },
      { name: "Fraude", open: 1, resolved: 0 },
    ]),
  "resolvidos sobre total somam as linhas do relatorio": () => {
    assert.deepStrictEqual(
      api.summarizeResolved([
        { total: 5, open: 4, resolved: 1 },
        { total: "7", open: "5", resolved: "2" },
      ]),
      { total: 12, resolved: 3, percent: 25 }
    );
    assert.deepStrictEqual(api.summarizeResolved([]), {
      total: 0,
      resolved: 0,
      percent: NaN,
    });
    assert.strictEqual(api.summarizeResolved(undefined).total, 0);
  },
  "opcoes nao repetem": () =>
    assert.deepStrictEqual(
      api.optionsFrom(reports, "company").map((item) => item.value),
      ["A", "B"]
    ),
  "categorias por nome e situacao": () => {
    const categories = [
      { name: "Assédio moral", status: "ACTIVE" },
      { name: "Fraude", status: "INACTIVE" },
    ];
    const names = (filters) =>
      api.filterCategories(categories, filters).map((item) => item.name);

    assert.deepStrictEqual(names({ name: "assedio" }), ["Assédio moral"]);
    assert.deepStrictEqual(names({ status: "INACTIVE" }), ["Fraude"]);
    assert.deepStrictEqual(names({ name: "fraude", status: "ACTIVE" }), []);
  },
};

let failed = 0;
Object.entries(tests).forEach(([name, run]) => {
  try {
    run();
    console.log(`ok - ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`FALHOU - ${name}\n${error.stack}`);
  }
});
console.log(`${Object.keys(tests).length - failed} ok, ${failed} falha(s)`);
process.exitCode = failed ? 1 : 0;
