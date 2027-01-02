export const PLANS = {
  basico: { name: "Básico", price: 0, productLimit: 25 as number | null },
  pro: { name: "Pro", price: 150000, productLimit: 200 as number | null },
  empresarial: { name: "Empresarial", price: 450000, productLimit: null as number | null },
};
export type PlanId = keyof typeof PLANS;
export const SUBSCRIPTION_DAYS = 30;
