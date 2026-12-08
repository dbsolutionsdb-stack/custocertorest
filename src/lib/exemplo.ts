import type { Negocio, Produto, ParamCenarios, ParamMC } from "./calculos";

export const negocioExemplo = (): Negocio => ({
  nome: "Pizzaria Exemplo",
  impostos: 6, app: 12, cartao: 3, lucro: 15,
  custosFixos: [
    { id: "f1", descricao: "Aluguel do ponto", valor: 4000, tipo: "operacional" },
    { id: "f2", descricao: "Salários e encargos", valor: 12000, tipo: "operacional" },
    { id: "f3", descricao: "Energia e gás (parcela fixa)", valor: 1500, tipo: "operacional" },
    { id: "f4", descricao: "Contador", valor: 800, tipo: "operacional" },
    { id: "f5", descricao: "Internet e sistemas", valor: 400, tipo: "operacional" },
    { id: "f6", descricao: "Marketing fixo", valor: 1000, tipo: "operacional" },
    { id: "f7", descricao: "Depreciação de forno e equipamentos", valor: 600, tipo: "depreciacao" },
    { id: "f8", descricao: "Juros de empréstimo", valor: 500, tipo: "financeira" },
  ],
});
export const cardapioExemplo = (): Produto[] => [
  { id: "p1", nome: "Pizza Calabresa G", preco: 55, insumos: 16, embalagem: 2, volume: 600 },
  { id: "p2", nome: "Pizza Margherita G", preco: 52, insumos: 15, embalagem: 2, volume: 400 },
  { id: "p3", nome: "Pizza Frango com Catupiry G", preco: 60, insumos: 20, embalagem: 2, volume: 500 },
  { id: "p4", nome: "Pizza Portuguesa G", preco: 62, insumos: 21, embalagem: 2, volume: 300 },
  { id: "p5", nome: "Pizza Brigadeiro Broto", preco: 40, insumos: 12, embalagem: 1.5, volume: 200 },
  { id: "p6", nome: "Refrigerante 2L", preco: 14, insumos: 7, embalagem: 0, volume: 700 },
];
export const cenariosExemplo = (): ParamCenarios => ({ custoPess: 20, custoOtim: -5, volPess: 0, volOtim: 0 });
export const mcExemplo = (): ParamMC => ({ n: 10000, semente: 2026, dpCusto: 10, dpVolume: 15, dpPreco: 0 });
