const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num2 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const int = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const ok = (x: number) => Number.isFinite(x);
export const brl = (x: number) => (ok(x) ? moeda.format(x) : "n/d");
export const n2 = (x: number) => (ok(x) ? num2.format(x) : "n/d");
export const pct = (x: number) => (ok(x) ? `${num2.format(x * 100)}%` : "n/d");
export const inteiro = (x: number) => (ok(x) ? int.format(x) : "n/d");
