import { filterCrud } from "src/components/general/crud/utils/filterCrud";

const RETIREMENT_PLAN_ID = "491e313c-a9cc-4806-9a88-8b122e212b3d";
const RETIREMENT_PLAN_NAME = "Pacote Acompanha (Aposentadoria)";

function isRetirementPlan(plan) {
  return Boolean(
    plan &&
      (plan.id === RETIREMENT_PLAN_ID || plan.name === RETIREMENT_PLAN_NAME)
  );
}

// Plano da pessoa logada. Sem empresa ou sem resposta, nao e aposentadoria.
async function loadIsRetirementPlan() {
  const companyId = localStorage.getItem("companyId");

  if (!companyId || companyId === "null") {
    return false;
  }

  try {
    const employees = await filterCrud(
      [{ name: "userId", model: localStorage.getItem("userId") }],
      "companies/employees"
    );
    return Boolean(
      employees && employees[0] && isRetirementPlan(employees[0].planId)
    );
  } catch (error) {
    return false;
  }
}

export { isRetirementPlan, loadIsRetirementPlan };
