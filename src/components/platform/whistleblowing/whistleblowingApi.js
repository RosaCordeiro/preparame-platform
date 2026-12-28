import axios from "axios";
import { baseApiUrl } from "src/global";

function authConfig() {
  return {
    headers: {
      authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  };
}

function hasCompanyLink() {
  const companyId = localStorage.getItem("companyId");
  return Boolean(companyId && companyId !== "null" && companyId !== "");
}

function ensureProfile(allowed) {
  const userType = localStorage.getItem("userType");
  return allowed.includes(userType);
}

function formatDate(value) {
  if (!value) {
    return "—";
  }

  return new Date(value).toLocaleString("pt-BR");
}

async function getJson(path, params) {
  const response = await axios.get(`${baseApiUrl}${path}`, {
    ...authConfig(),
    params,
  });
  return response.data;
}

async function getAllPages(path) {
  const limit = 50;
  let page = 1;
  let items = [];
  let total = 0;

  do {
    const result = await getJson(path, { page, limit });
    const pageItems = result.items || [];
    items = items.concat(pageItems);
    total = Number(result.total) || 0;
    page += 1;

    if (pageItems.length === 0) {
      break;
    }
  } while (items.length < total);

  return items;
}

async function sendJson(method, path, data) {
  const response = await axios({
    method,
    url: `${baseApiUrl}${path}`,
    data,
    ...authConfig(),
  });
  return response.data;
}

export {
  ensureProfile,
  formatDate,
  getAllPages,
  getJson,
  hasCompanyLink,
  sendJson,
};
