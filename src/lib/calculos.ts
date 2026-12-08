// Todas as fórmulas do CustoCerto. Funções puras, usadas pelas abas e pela memória de cálculo.

export type TipoCusto = "operacional" | "financeira" | "depreciacao";
export interface CustoFixo { id: string; descricao: string; valor: number; tipo: TipoCusto }
export interface Produto { id: string; nome: string; preco: number; insumos: number; embalagem: number; volume: number }
/** Percentuais em pontos (6 = 6%). */
export interface Negocio { nome: string; custosFixos: CustoFixo[]; impostos: number; app: number; cartao: number; lucro: number }

export const r2 = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100;

export function custosFixos(n: Negocio) {
  let total = 0, financeira = 0, depreciacao = 0;
  for (const c of n.custosFixos) {
    const v = Number(c.valor) || 0;
    total += v;
    if (c.tipo === "financeira") financeira += v;
    if (c.tipo === "depreciacao") depreciacao += v;
  }
  return {
    total, financeira, depreciacao,
    operacional: total - financeira,
    economico: total,
    financeiro: total - depreciacao,
    /** Base do rateio na absorção: exclui despesas financeiras. */
    rateavel: total - financeira,
  };
}

export const percentualVariavel = (n: Negocio) => (n.impostos + n.app + n.cartao) / 100;

export interface Fatores { custo?: number; volume?: number; preco?: number }

export function margemContribuicao(n: Negocio, produtos: Produto[], f: Fatores = {}) {
  const fc = f.custo ?? 1, fv = f.volume ?? 1, fp = f.preco ?? 1;
  const pv = percentualVariavel(n);
  const base = produtos.map((p) => ({ ...p, preco: p.preco * fp, insumos: p.insumos * fc, embalagem: p.embalagem * fc, volume: p.volume * fv }));
  const volumeTotal = base.reduce((s, p) => s + p.volume, 0);
  const linhas = base.map((p) => {
    const cv = p.insumos + p.embalagem;
    const dv = p.preco * pv;
    const mcu = p.preco - cv - dv;
    return {
      id: p.id, nome: p.nome, preco: p.preco, insumos: p.insumos, embalagem: p.embalagem, volume: p.volume,
      cv, dv, mcu, mcp: p.preco > 0 ? mcu / p.preco : 0, mct: mcu * p.volume,
      mix: volumeTotal > 0 ? p.volume / volumeTotal : 0, receita: p.preco * p.volume,
    };
  });
  const receita = linhas.reduce((s, l) => s + l.receita, 0);
  const cvTotal = linhas.reduce((s, l) => s + l.cv * l.volume, 0);
  const dvTotal = linhas.reduce((s, l) => s + l.dv * l.volume, 0);
  const mcTotal = linhas.reduce((s, l) => s + l.mct, 0);
  const mcMedia = linhas.reduce((s, l) => s + l.mcu * l.mix, 0);
  return { linhas, pv, volumeTotal, receita, cvTotal, dvTotal, mcTotal, mcMedia, mcPercMedia: receita > 0 ? mcTotal / receita : 0 };
}
export type MC = ReturnType<typeof margemContribuicao>;

export type StatusPreco = "abaixo" | "adequado" | "acima";
export function markup(n: Negocio, mc: MC) {
  const cf = custosFixos(n).total;
  const pctFixo = mc.receita > 0 ? cf / mc.receita : 0;
  const soma = mc.pv + pctFixo + n.lucro / 100;
  const divisor = 1 - soma;
  const possivel = divisor > 0;
  const multiplicador = possivel ? 1 / divisor : NaN;
  const linhas = mc.linhas.map((l) => {
    const sugerido = possivel ? l.cv * multiplicador : NaN;
    const dif = l.preco - sugerido;
    const razao = sugerido > 0 ? l.preco / sugerido : NaN;
    const status: StatusPreco = razao < 0.95 ? "abaixo" : razao > 1.05 ? "acima" : "adequado";
    return { id: l.id, nome: l.nome, cv: l.cv, preco: l.preco, sugerido, dif, difPerc: sugerido > 0 ? dif / sugerido : NaN, status };
  });
  return { cf, pctFixo, soma, divisor, multiplicador, possivel, linhas };
}

export function absorcao(n: Negocio, mc: MC) {
  const cf = custosFixos(n);
  const linhas = mc.linhas.map((l) => {
    const rateioTotal = cf.rateavel * l.mix;
    const rateioUnit = l.volume > 0 ? rateioTotal / l.volume : 0;
    const custoAbs = l.cv + rateioUnit;
    return { id: l.id, nome: l.nome, cv: l.cv, rateioTotal, rateioUnit, custoAbs, mcu: l.mcu, lucroAbs: l.preco - l.dv - custoAbs };
  });
  const custoProdutosAbs = mc.cvTotal + cf.rateavel;
  const resultadoVariavel = mc.mcTotal - cf.total;
  const resultadoOperacionalAbs = mc.receita - custoProdutosAbs - mc.dvTotal;
  const resultadoAbs = resultadoOperacionalAbs - cf.financeira;
  return { rateavel: cf.rateavel, financeira: cf.financeira, cfTotal: cf.total, linhas, custoProdutosAbs, resultadoVariavel, resultadoOperacionalAbs, resultadoAbs };
}

export type TipoPE = "operacional" | "economico" | "financeiro";
export function pontoEquilibrio(n: Negocio, mc: MC) {
  const cf = custosFixos(n);
  const calc = (fixo: number) => {
    const qtd = mc.mcMedia > 0 ? fixo / mc.mcMedia : Infinity;
    const valor = mc.mcPercMedia > 0 ? fixo / mc.mcPercMedia : Infinity;
    return { fixo, qtd, qtdArred: Math.ceil(qtd), valor, porProduto: mc.linhas.map((l) => ({ id: l.id, nome: l.nome, mix: l.mix, qtd: Math.ceil(qtd * l.mix - 1e-9) })) };
  };
  const tipos = { operacional: calc(cf.operacional), economico: calc(cf.economico), financeiro: calc(cf.financeiro) };
  const resultado = mc.mcTotal - cf.total;
  const margemSeguranca = mc.receita > 0 ? (mc.receita - tipos.economico.valor) / mc.receita : 0;
  const gao = resultado !== 0 ? mc.mcTotal / resultado : NaN;
  return { tipos, resultado, margemSeguranca, gao };
}

/** Curva receita × custo total (fixo econômico + variáveis) de 0 a 1,5× o volume atual. */
export function curvaCVL(n: Negocio, mc: MC, pontos = 30) {
  const cf = custosFixos(n).economico;
  const out: { volume: number; receita: number; custo: number }[] = [];
  const max = mc.volumeTotal * 1.5;
  const varUnit = mc.volumeTotal > 0 ? (mc.cvTotal + mc.dvTotal) / mc.volumeTotal : 0;
  const recUnit = mc.volumeTotal > 0 ? mc.receita / mc.volumeTotal : 0;
  for (let i = 0; i <= pontos; i++) {
    const v = (max * i) / pontos;
    out.push({ volume: Math.round(v), receita: r2(recUnit * v), custo: r2(cf + varUnit * v) });
  }
  return out;
}

export function media(xs: number[]) { return xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0; }
/** Desvio padrão amostral (n − 1), igual ao DESVPAD.A. */
export function desvioAmostral(xs: number[]) {
  if (xs.length < 2) return 0;
  const m = media(xs);
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1));
}

export interface ParamCenarios { custoPess: number; custoOtim: number; volPess: number; volOtim: number }
export function cenarios(n: Negocio, produtos: Produto[], p: ParamCenarios) {
  const defs = [
    { nome: "Pessimista", custo: 1 + p.custoPess / 100, volume: 1 + p.volPess / 100 },
    { nome: "Regular", custo: 1, volume: 1 },
    { nome: "Otimista", custo: 1 + p.custoOtim / 100, volume: 1 + p.volOtim / 100 },
  ];
  const lista = defs.map((d) => {
    const mc = margemContribuicao(n, produtos, { custo: d.custo, volume: d.volume });
    const pe = pontoEquilibrio(n, mc);
    const cvMedio = mc.volumeTotal > 0 ? mc.cvTotal / mc.volumeTotal : 0;
    return { ...d, cvMedio, mcuPrimeiro: mc.linhas[0]?.mcu ?? 0, cvPrimeiro: mc.linhas[0]?.cv ?? 0, mcMedia: mc.mcMedia, mcPercMedia: mc.mcPercMedia, peQtd: pe.tipos.economico.qtdArred, peValor: pe.tipos.economico.valor, resultado: pe.resultado };
  });
  const est = (k: "peQtd" | "peValor" | "resultado") => { const xs = lista.map((c) => c[k]); return { media: media(xs), desvio: desvioAmostral(xs) }; };
  return { lista, estatisticas: { peQtd: est("peQtd"), peValor: est("peValor"), resultado: est("resultado") } };
}

/** Gerador pseudoaleatório com semente (mulberry32) para resultados reproduzíveis. */
export function geradorSemente(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Box-Muller: transforma dois uniformes em uma normal padrão. */
export function boxMuller(u: () => number) {
  let u1 = u();
  while (u1 <= 0) u1 = u();
  const u2 = u();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}
/** Função erro, aproximação de Abramowitz e Stegun 7.1.26. */
export function erf(x: number) {
  const s = x < 0 ? -1 : 1; const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
  return s * y;
}
export const phi = (z: number) => 0.5 * (1 + erf(z / Math.SQRT2));

export function percentil(ordenado: number[], p: number) {
  if (!ordenado.length) return 0;
  const idx = (ordenado.length - 1) * p;
  const lo = Math.floor(idx), hi = Math.ceil(idx);
  return (ordenado[lo] ?? 0) + ((ordenado[hi] ?? 0) - (ordenado[lo] ?? 0)) * (idx - lo);
}
export function histograma(xs: number[], faixas = 40) {
  const v = xs.filter(Number.isFinite);
  if (!v.length) return [];
  let min = Infinity, max = -Infinity;
  for (const x of v) { if (x < min) min = x; if (x > max) max = x; }
  const larg = (max - min) / faixas || 1;
  const cont = new Array<number>(faixas).fill(0);
  for (const x of v) { const i = Math.min(faixas - 1, Math.floor((x - min) / larg)); cont[i] = (cont[i] ?? 0) + 1; }
  return cont.map((c, i) => ({ inicio: min + i * larg, centro: min + (i + 0.5) * larg, fim: min + (i + 1) * larg, contagem: c }));
}

export interface ParamMC { n: number; semente: number; dpCusto: number; dpVolume: number; dpPreco: number }
export const limitarSimulacoes = (n: number) => Math.min(50000, Math.max(1000, Math.round(n || 0)));

export function monteCarlo(neg: Negocio, produtos: Produto[], p: ParamMC) {
  const N = limitarSimulacoes(p.n);
  const base = margemContribuicao(neg, produtos);
  const cf = custosFixos(neg).economico;
  const rnd = geradorSemente(p.semente);
  const resultados = new Array<number>(N);
  const pes = new Array<number>(N);
  let prejuizos = 0;
  for (let i = 0; i < N; i++) {
    const fc = Math.max(0, 1 + (p.dpCusto / 100) * boxMuller(rnd));
    const fv = Math.max(0, 1 + (p.dpVolume / 100) * boxMuller(rnd));
    const fp = Math.max(0, 1 + (p.dpPreco / 100) * boxMuller(rnd));
    // Mix mantido: fatores aplicados igualmente a todos os produtos (custo = insumos + embalagem).
    const receita = base.receita * fp * fv;
    const cv = base.cvTotal * fc * fv;
    const dv = receita * base.pv;
    const mc = receita - cv - dv;
    const res = mc - cf;
    resultados[i] = res;
    const mcp = receita > 0 ? mc / receita : 0;
    pes[i] = mcp > 0 ? cf / mcp : Infinity;
    if (res < 0) prejuizos++;
  }
  const mu = media(resultados);
  const sigma = desvioAmostral(resultados);
  const ord = [...resultados].sort((a, b) => a - b);
  const z = sigma > 0 ? (0 - mu) / sigma : mu < 0 ? Infinity : -Infinity;
  return {
    n: N, semente: p.semente, mu, sigma, min: ord[0] ?? 0, max: ord[N - 1] ?? 0,
    p5: percentil(ord, 0.05), p95: percentil(ord, 0.95),
    probEmpirica: prejuizos / N, prejuizos, z, probNormal: phi(z),
    histResultado: histograma(resultados, 40), histPE: histograma(pes, 40),
    peInviaveis: pes.filter((x) => !Number.isFinite(x)).length,
  };
}
export type ResultadoMC = ReturnType<typeof monteCarlo>;
