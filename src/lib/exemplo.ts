import type { Negocio, Produto, ParamCenarios, ParamMC } from "./calculos";

export const negocioExemplo = (): Negocio => ({
  nome: "Pizzaria Exemplo",
  impostos: 6, app: 12, cartao: 3, lucro: 15,
  custosFixos: [
    { id: "f1", descricao: "Aluguel", valor: 6000, tipo: "operacional" },
    { id: "f2", descricao: "Salários e encargos", valor: 28000, tipo: "operacional" },
    { id: "f3", descricao: "Energia e gás", valor: 3500, tipo: "operacional" },
    { id: "f4", descricao: "Contador", valor: 1200, tipo: "operacional" },
    { id: "f5", descricao: "Sistemas e internet", valor: 600, tipo: "operacional" },
    { id: "f6", descricao: "Marketing", valor: 2500, tipo: "operacional" },
    { id: "f7", descricao: "Depreciação de equipamentos", valor: 1200, tipo: "depreciacao" },
    { id: "f8", descricao: "Juros de empréstimo", valor: 1000, tipo: "financeira" },
  ],
});
export const cardapioExemplo = (): Produto[] => [
  { id: "p1", nome: "Pizza Calabresa G", preco: 55, custo: 18, volume: 600 },
  { id: "p2", nome: "Pizza Margherita G", preco: 52, custo: 17, volume: 400 },
  { id: "p3", nome: "Pizza Frango com Catupiry G", preco: 60, custo: 22, volume: 500 },
  { id: "p4", nome: "Pizza Portuguesa G", preco: 62, custo: 23, volume: 300 },
  { id: "p5", nome: "Pizza Brigadeiro Broto", preco: 40, custo: 13.5, volume: 200 },
  { id: "p6", nome: "Refrigerante 2L", preco: 14, custo: 7, volume: 700 },
];
export const cenariosExemplo = (): ParamCenarios => ({ custoPess: 20, custoOtim: -5, volPess: 0, volOtim: 0 });
export const mcExemplo = (): ParamMC => ({ n: 10000, semente: 2026, dpCusto: 10, dpVolume: 15, dpPreco: 0 });

/** Negócio vazio para o assistente "Criar do zero": mesmas linhas, valores em branco (NaN). */
export const negocioVazio = (): Negocio => ({ nome: "", impostos: NaN, app: NaN, cartao: NaN, lucro: NaN,
  custosFixos: negocioExemplo().custosFixos.map((c) => ({ ...c, descricao: "", valor: NaN })) });
export const cardapioVazio = (): Produto[] => cardapioExemplo().map((p) => ({ ...p, nome: "", preco: NaN, custo: NaN, volume: NaN }));
