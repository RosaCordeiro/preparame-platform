/*
 * Teste do getAllPages sem runner: roda com `node`, usando o Babel que ja vem
 * com o @quasar/app. Garante que a lista nao volta a parar na primeira pagina.
 */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const babel = require("@babel/core");

const FILE = path.join(
  __dirname,
  "../src/components/platform/whistleblowing/whistleblowingApi.js"
);

function loadApi(axios) {
  const { code } = babel.transformSync(fs.readFileSync(FILE, "utf8"), {
    babelrc: false,
    configFile: false,
    plugins: [require.resolve("@babel/plugin-transform-modules-commonjs")],
  });
  const stubs = {
    axios: { __esModule: true, default: axios },
    "src/global": { baseApiUrl: "http://api" },
  };
  const module = { exports: {} };
  const localStorage = { getItem: () => "token" };

  new Function("require", "module", "exports", "localStorage", code)(
    (name) => stubs[name],
    module,
    module.exports,
    localStorage
  );

  return module.exports;
}

function fakeAxios(totalItems, reportedTotal = totalItems) {
  const calls = [];
  const all = Array.from({ length: totalItems }, (_, index) => index);

  return {
    calls,
    get: async (url, { params }) => {
      calls.push(params);
      assert.ok(calls.length < 20, "getAllPages nao parou");
      const start = (params.page - 1) * params.limit;
      return {
        data: {
          items: all.slice(start, start + params.limit),
          total: reportedTotal,
        },
      };
    },
  };
}

const tests = {
  "junta as paginas ate o total": async () => {
    const axios = fakeAxios(69);
    const items = await loadApi(axios).getAllPages("/reports");

    assert.strictEqual(items.length, 69);
    assert.strictEqual(new Set(items).size, 69);
    assert.deepStrictEqual(axios.calls, [
      { page: 1, limit: 50 },
      { page: 2, limit: 50 },
    ]);
  },
  "faz uma chamada so quando cabe em uma pagina": async () => {
    const axios = fakeAxios(50);
    const items = await loadApi(axios).getAllPages("/reports");

    assert.strictEqual(items.length, 50);
    assert.strictEqual(axios.calls.length, 1);
  },
  "para em pagina vazia mesmo com total maior": async () => {
    const axios = fakeAxios(50, 80);
    const items = await loadApi(axios).getAllPages("/reports");

    assert.strictEqual(items.length, 50);
    assert.strictEqual(axios.calls.length, 2);
  },
  "devolve lista vazia sem registros": async () => {
    const items = await loadApi(fakeAxios(0)).getAllPages("/reports");

    assert.deepStrictEqual(items, []);
  },
};

(async () => {
  let failed = 0;

  for (const [name, run] of Object.entries(tests)) {
    try {
      await run();
      console.log(`ok - ${name}`);
    } catch (error) {
      failed += 1;
      console.error(`FALHOU - ${name}\n${error.stack}`);
    }
  }

  console.log(`${Object.keys(tests).length - failed} ok, ${failed} falha(s)`);
  process.exitCode = failed ? 1 : 0;
})();
