// Todas as fórmulas do CustoCerto. Funções puras, usadas pelas abas e pela memória de cálculo.
import { brl, inteiro, n2, pct } from "./formato";

export type TipoCusto = "operacional" | "financeira" | "depreciacao";
export interface CustoFixo { id: string; descricao: string; valor: number; tipo: TipoCusto }
export interface Produto { id: string; nome: string; preco: number; custo: number; volume: number }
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

export const percentualVariavel = (n: Negocio) => ((Number(n.impostos) || 0) + (Number(n.app) || 0) + (Number(n.cartao) || 0)) / 100;

export interface Fatores { custo?: number; volume?: number; preco?: number }

export function margemContribuicao(n: Negocio, produtos: Produto[], f: Fatores = {}) {
  const fc = f.custo ?? 1, fv = f.volume ?? 1, fp = f.preco ?? 1;
  const pv = percentualVariavel(n);
  const base = produtos.map((p) => ({ ...p, preco: (Number(p.preco) || 0) * fp, custo: (Number(p.custo) || 0) * fc, volume: (Number(p.volume) || 0) * fv }));
  const volumeTotal = base.reduce((s, p) => s + p.volume, 0);
  const linhas = base.map((p) => {
    const cv = p.custo;
    const dv = p.preco * pv;
    const mcu = p.preco - cv - dv;
    return {
      id: p.id, nome: p.nome, preco: p.preco, volume: p.volume,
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
  const soma = mc.pv + pctFixo + (Number(n.lucro) || 0) / 100;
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
/** Box Muller: transforma dois uniformes em uma normal padrão. */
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
    // Mix mantido: fatores aplicados igualmente a todos os produtos (custo variável por unidade).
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

/** Faixas didáticas editáveis para negócios de alimentação. Valores em proporção. */
export const REFERENCIAS = {
  mc: { baixa: 0.40, adequada: 0.55 },
  seguranca: { critica: 0.10, atencao: 0.25 },
  prejuizo: { baixo: 0.05, moderado: 0.20 },
  margemLiquida: { baixa: 0.05, saudavel: 0.15 },
  cmv: { bom: 0.35, atencao: 0.45 },
  appAlto: 0.10,
  reducaoAppSimulada: 0.02,
  margemSegurancaAlvo: 0.25,
} as const;

export type IndicadorReferencia = "mc" | "seguranca" | "prejuizo" | "margemLiquida" | "cmv";
export type TomReferencia = "bom" | "atencao" | "ruim";
export interface ClassificacaoReferencia { faixa: string; tom: TomReferencia; leitura: string }

/** Classifica um indicador e devolve também a leitura curta usada nas ajudas. */
export function classificarReferencia(tipo: IndicadorReferencia, valor: number): ClassificacaoReferencia {
  if (!Number.isFinite(valor)) return { faixa: "Sem dados", tom: "atencao", leitura: "Preencha os dados para comparar com a referência." };
  let faixa = "", tom: TomReferencia = "atencao", referencia = "";
  if (tipo === "mc") {
    const r = REFERENCIAS.mc;
    if (valor < r.baixa) { faixa = "Baixa"; tom = "ruim"; }
    else if (valor <= r.adequada) { faixa = "Adequada"; tom = "bom"; }
    else { faixa = "Alta"; tom = "bom"; }
    referencia = `Abaixo de ${pct(r.baixa)} é baixa, de ${pct(r.baixa)} a ${pct(r.adequada)} é adequada e acima disso é alta.`;
  } else if (tipo === "seguranca") {
    const r = REFERENCIAS.seguranca;
    if (valor < r.critica) { faixa = "Crítica"; tom = "ruim"; }
    else if (valor <= r.atencao) { faixa = "Atenção"; tom = "atencao"; }
    else { faixa = "Confortável"; tom = "bom"; }
    referencia = `Abaixo de ${pct(r.critica)} é crítica, de ${pct(r.critica)} a ${pct(r.atencao)} pede atenção e acima disso é confortável.`;
  } else if (tipo === "prejuizo") {
    const r = REFERENCIAS.prejuizo;
    if (valor < r.baixo) { faixa = "Baixo risco"; tom = "bom"; }
    else if (valor <= r.moderado) { faixa = "Moderado"; tom = "atencao"; }
    else { faixa = "Alto risco"; tom = "ruim"; }
    referencia = `Abaixo de ${pct(r.baixo)} o risco é baixo, de ${pct(r.baixo)} a ${pct(r.moderado)} é moderado e acima disso é alto.`;
  } else if (tipo === "margemLiquida") {
    const r = REFERENCIAS.margemLiquida;
    if (valor < r.baixa) { faixa = "Baixa"; tom = "ruim"; }
    else if (valor <= r.saudavel) { faixa = "Saudável"; tom = "bom"; }
    else { faixa = "Muito boa"; tom = "bom"; }
    referencia = `Abaixo de ${pct(r.baixa)} é baixa, de ${pct(r.baixa)} a ${pct(r.saudavel)} é saudável e acima disso é muito boa.`;
  } else {
    const r = REFERENCIAS.cmv;
    if (valor <= r.bom) { faixa = "Bom"; tom = "bom"; }
    else if (valor <= r.atencao) { faixa = "Atenção"; tom = "atencao"; }
    else { faixa = "Alto"; tom = "ruim"; }
    referencia = `Até ${pct(r.bom)} é bom, de ${pct(r.bom)} a ${pct(r.atencao)} pede atenção e acima disso é alto.`;
  }
  return { faixa, tom, leitura: `Valor atual ${pct(valor)}: ${faixa.toLowerCase()}. ${referencia}` };
}

export const cmvProduto = (preco: number, custo: number) => preco > 0 ? custo / preco : NaN;
export const margemLiquida = (mc: MC, resultado: number) => mc.receita > 0 ? resultado / mc.receita : NaN;

export interface AnaliseRegras { titulo: string; paragrafos: string[] }

export function impactoReajustes(n: Negocio, mc: MC) {
  const mk = markup(n, mc);
  if (!mk.possivel) return { total: 0, produtos: [] as { nome: string; impacto: number; diferenca: number }[] };
  const produtos = mc.linhas.map((l, i) => {
    const sugerido = mk.linhas[i]?.sugerido ?? l.preco;
    const diferenca = Math.max(0, sugerido - l.preco);
    return { nome: l.nome, diferenca, impacto: diferenca * l.volume * (1 - mc.pv) };
  }).filter((p) => p.diferenca > 0);
  return { total: produtos.reduce((s, p) => s + p.impacto, 0), produtos };
}

export function analisarResumo(n: Negocio, mc: MC): AnaliseRegras {
  const pe = pontoEquilibrio(n, mc);
  const liquida = margemLiquida(mc, pe.resultado);
  const classeMC = classificarReferencia("mc", mc.mcPercMedia);
  const classeMS = classificarReferencia("seguranca", pe.margemSeguranca);
  return { titulo: "Análise do resumo", paragrafos: [
    `O faturamento estimado é ${brl(mc.receita)}. Depois dos custos e despesas que variam com as vendas, sobram ${brl(mc.mcTotal)} para pagar os custos fixos e gerar resultado.`,
    `A MC média é ${pct(mc.mcPercMedia)}, faixa ${classeMC.faixa.toLowerCase()} para alimentação. O resultado do mês é ${brl(pe.resultado)}, equivalente a ${pct(liquida)} do faturamento.`,
    `O ponto de equilíbrio econômico é ${brl(pe.tipos.economico.valor)}. A folga atual é ${brl(mc.receita - pe.tipos.economico.valor)} e a margem de segurança é ${pct(pe.margemSeguranca)}, faixa ${classeMS.faixa.toLowerCase()}.`,
  ] };
}

export function analisarPreco(n: Negocio, mc: MC): AnaliseRegras {
  const mk = markup(n, mc);
  const reaj = impactoReajustes(n, mc);
  const maiorUn = [...mc.linhas].sort((a, b) => b.mcu - a.mcu)[0];
  const maiorTotal = [...mc.linhas].sort((a, b) => b.mct - a.mct)[0];
  if (!mc.linhas.length) return { titulo: "Análise de preço e margem", paragrafos: ["Cadastre produtos para receber a análise de preços e margens."] };
  const cmvs = mc.linhas.map((l) => {
    const cmv = cmvProduto(l.preco, l.cv);
    return `${l.nome}: ${pct(cmv)}, ${classificarReferencia("cmv", cmv).faixa.toLowerCase()}`;
  }).join(" · ");
  return { titulo: "Análise de preço e margem", paragrafos: [
    mk.possivel
      ? reaj.produtos.length
        ? `${reaj.produtos.length} produtos estão abaixo do preço sugerido: ${reaj.produtos.map((p) => p.nome).join(", ")}. Ajustar todos elevaria o resultado em até ${brl(reaj.total)} por mês, mantido o volume.`
        : "Nenhum produto está abaixo do preço sugerido. Revise custos e taxas antes de elevar preços."
      : "O markup não pode ser calculado porque as taxas e o lucro desejado somam 100% ou mais. Revise esses percentuais.",
    maiorUn && maiorTotal ? `${maiorUn.nome} tem a maior MC unitária, ${brl(maiorUn.mcu)}. ${maiorTotal.nome} tem a maior MC total, ${brl(maiorTotal.mct)}. O primeiro rende mais por venda; o segundo sustenta mais o resultado pelo volume.` : "Cadastre volumes para comparar o mix.",
    `CMV de cada produto: ${cmvs}. Acima de ${pct(REFERENCIAS.cmv.atencao)}, vale renegociar insumos, rever a ficha técnica ou avaliar o preço.`,
  ] };
}

export function analisarAbsorcao(n: Negocio, mc: MC): AnaliseRegras {
  const ab = absorcao(n, mc);
  const pior = [...ab.linhas].sort((a, b) => b.rateioUnit - a.rateioUnit)[0];
  return { titulo: "Análise de variável e absorção", paragrafos: [
    `Os dois resultados são ${brl(ab.resultadoVariavel)} porque toda a produção foi vendida. Os mesmos ${brl(ab.cfTotal)} de custos fixos entram no mês; apenas a apresentação muda.`,
    `Na absorção, ${brl(ab.rateavel)} são rateados pelo volume e ${brl(ab.financeira)} de juros ficam fora do rateio. Cada produto recebe uma parcela que aumenta seu custo unitário.`,
    pior ? `${pior.nome} parece ${brl(pior.rateioUnit)} pior por unidade na absorção por causa do rateio. Isso não significa que sua contribuição caiu: a MC unitária continua ${brl(pior.mcu)}.` : "Cadastre produtos para comparar os custos unitários.",
    "Para decidir preço, mix e volume, use a margem de contribuição. Ela mostra o que cada venda deixa para pagar os fixos sem depender de um critério de rateio.",
  ] };
}

export function analisarPE(n: Negocio, mc: MC): AnaliseRegras {
  const pe = pontoEquilibrio(n, mc);
  const cf = custosFixos(n);
  const unidades = pe.tipos.economico.porProduto.map((p) => `${p.nome}: ${inteiro(p.qtd)} un`).join(" · ");
  return { titulo: "Análise do ponto de equilíbrio", paragrafos: [
    `PE operacional: ${brl(pe.tipos.operacional.valor)}. PE econômico: ${brl(pe.tipos.economico.valor)}. PE financeiro: ${brl(pe.tipos.financeiro.valor)}.`,
    `A diferença entre operacional e econômico vem de ${brl(cf.financeira)} em juros. A diferença entre econômico e financeiro vem de ${brl(cf.depreciacao)} em depreciação, que não sai do caixa no mês.`,
    `No mix atual, o PE econômico pede ${unidades}. O volume total necessário é ${inteiro(pe.tipos.economico.qtdArred)} unidades.`,
    `Hoje a margem de segurança é ${pct(pe.margemSeguranca)} e o resultado é ${brl(pe.resultado)}. Quanto maior a folga, menor a chance de uma queda nas vendas gerar prejuízo.`,
  ] };
}

export function analisarGraficoPE(n: Negocio, mc: MC): AnaliseRegras {
  const pe = pontoEquilibrio(n, mc);
  return { titulo: "Como ler o gráfico de equilíbrio", paragrafos: [
    `As linhas se cruzam em aproximadamente ${inteiro(pe.tipos.economico.qtdArred)} unidades e ${brl(pe.tipos.economico.valor)} de receita. Nesse ponto, receita e custo total são iguais.`,
    `À esquerda do cruzamento fica a área de prejuízo, pois o custo total supera a receita. À direita fica a área de lucro.`,
    `O negócio está hoje em ${inteiro(mc.volumeTotal)} unidades e ${brl(mc.receita)} de receita, com resultado de ${brl(pe.resultado)}. A distância até o cruzamento representa a folga de ${pct(pe.margemSeguranca)}.`,
  ] };
}

export function analisarCenarios(n: Negocio, produtos: Produto[], p: ParamCenarios): AnaliseRegras {
  const c = cenarios(n, produtos, p).lista;
  const pess = c[0], reg = c[1], otim = c[2];
  if (!pess || !reg || !otim) return { titulo: "Análise dos cenários", paragrafos: ["Preencha os cenários para comparar os resultados."] };
  return { titulo: "Análise dos cenários", paragrafos: [
    `No pessimista, o PE sobe ${inteiro(pess.peQtd - reg.peQtd)} unidades e o resultado muda de ${brl(reg.resultado)} para ${brl(pess.resultado)}.`,
    `No otimista, o PE muda ${inteiro(otim.peQtd - reg.peQtd)} unidades em relação ao regular e o resultado chega a ${brl(otim.resultado)}.`,
    `Entre pessimista e otimista, o PE varia de ${inteiro(pess.peQtd)} a ${inteiro(otim.peQtd)} unidades e o resultado varia ${brl(otim.resultado - pess.resultado)}. Use essa amplitude para dimensionar caixa e metas.`,
  ] };
}

export function analisarMonteCarlo(r: ResultadoMC | null): AnaliseRegras {
  if (!r) return { titulo: "Análise da simulação", paragrafos: ["Rode a simulação para receber a leitura da probabilidade, do z e dos percentis."] };
  const classe = classificarReferencia("prejuizo", r.probEmpirica);
  return { titulo: "Análise da simulação", paragrafos: [
    `A probabilidade de prejuízo foi ${pct(r.probEmpirica)}, classificada como ${classe.faixa.toLowerCase()}. Foram ${inteiro(r.prejuizos)} meses negativos em ${inteiro(r.n)} simulações.`,
    `O z é ${n2(r.z)}. Ele mede quantos desvios padrão separam o resultado médio de zero. Quanto mais positivo, maior a proximidade do prejuízo.`,
    `No percentil 5%, o resultado é ${brl(r.p5)}. Isso significa que 5% dos meses simulados ficaram nesse valor ou abaixo dele. No percentil 95%, o resultado é ${brl(r.p95)}.`,
    `O resultado médio foi ${brl(r.mu)} com desvio padrão de ${brl(r.sigma)}. Se o percentil 5% for negativo, ele ajuda a dimensionar uma reserva de caixa.`,
  ] };
}

export type PrioridadeAcao = "alta" | "media" | "baixa";
export interface AcaoPlano {
  id: string; prioridade: PrioridadeAcao; titulo: string; problema: string;
  acao: string; impacto: number | null; impactoTexto?: string; indicador: string;
}

/** Plano por regras determinísticas. As estimativas mantêm mix e volumes atuais. */
export function gerarPlanoAcao(n: Negocio, produtos: Produto[], risco: ResultadoMC | null): AcaoPlano[] {
  const mc = margemContribuicao(n, produtos);
  const pe = pontoEquilibrio(n, mc);
  const cf = custosFixos(n);
  const acoes: AcaoPlano[] = [];
  const reaj = impactoReajustes(n, mc);
  if (reaj.produtos.length) acoes.push({
    id: "precos", prioridade: reaj.total > Math.abs(pe.resultado) * 0.25 ? "alta" : "media",
    titulo: "Revisar preços abaixo do sugerido",
    problema: `${reaj.produtos.length} produtos estão abaixo do preço sugerido: ${reaj.produtos.map((p) => p.nome).join(", ")}.`,
    acao: "Avalie reajustes graduais até o preço sugerido, acompanhando a reação do volume.",
    impacto: reaj.total, indicador: "MC total e volume por produto",
  });
  const cmvAltos = mc.linhas.map((l) => ({ ...l, cmv: cmvProduto(l.preco, l.cv) })).filter((l) => l.cmv > REFERENCIAS.cmv.atencao);
  if (cmvAltos.length) {
    const impacto = cmvAltos.reduce((s, l) => s + Math.max(0, l.cv - l.preco * REFERENCIAS.cmv.atencao) * l.volume, 0);
    acoes.push({ id: "cmv", prioridade: "alta", titulo: "Reduzir o CMV dos produtos críticos",
      problema: `${cmvAltos.map((l) => `${l.nome} com ${pct(l.cmv)}`).join(" · ")} acima do limite de ${pct(REFERENCIAS.cmv.atencao)}.`,
      acao: "Renegocie insumos, revise fichas técnicas e porções antes de mexer no volume.",
      impacto, impactoTexto: "Estimativa para levar esses produtos a 45% de CMV.", indicador: "CMV por produto",
    });
  }
  if (pe.margemSeguranca < REFERENCIAS.margemSegurancaAlvo && mc.volumeTotal > 0 && mc.mcMedia > 0 && Number.isFinite(pe.tipos.economico.valor)) {
    const receitaAlvo = pe.tipos.economico.valor / (1 - REFERENCIAS.margemSegurancaAlvo);
    const precoMedio = mc.receita / mc.volumeTotal;
    const unidades = Math.max(0, Math.ceil(receitaAlvo / precoMedio - mc.volumeTotal));
    acoes.push({ id: "seguranca", prioridade: pe.margemSeguranca < REFERENCIAS.seguranca.critica ? "alta" : "media",
      titulo: "Ampliar a folga sobre o ponto de equilíbrio",
      problema: `A margem de segurança é ${pct(pe.margemSeguranca)}, abaixo da meta de ${pct(REFERENCIAS.margemSegurancaAlvo)}.`,
      acao: `Venda ${inteiro(unidades)} unidades a mais no mix atual ou reduza custos fixos para buscar 25% de folga.`,
      impacto: unidades * mc.mcMedia, impactoTexto: "Resultado adicional estimado com as unidades extras.", indicador: "Margem de segurança e PE econômico",
    });
  }
  if (risco && risco.probEmpirica > REFERENCIAS.prejuizo.baixo) {
    const reserva = Math.max(0, -risco.p5);
    acoes.push({ id: "reserva", prioridade: risco.probEmpirica > REFERENCIAS.prejuizo.moderado ? "alta" : "media",
      titulo: "Criar uma reserva para meses ruins",
      problema: `A probabilidade de prejuízo é ${pct(risco.probEmpirica)} e o percentil 5% é ${brl(risco.p5)}.`,
      acao: reserva > 0 ? `Forme gradualmente uma reserva de caixa de ${brl(reserva)}.` : "Monitore o risco e mantenha uma reserva de caixa para oscilações.",
      impacto: null, impactoTexto: "A reserva protege o caixa e não altera diretamente o resultado.", indicador: "Probabilidade de prejuízo e percentil 5%",
    });
  }
  if ((Number(n.app) || 0) / 100 > REFERENCIAS.appAlto) {
    const reducao = Math.min(REFERENCIAS.reducaoAppSimulada, (Number(n.app) || 0) / 100);
    acoes.push({ id: "app", prioridade: "media", titulo: "Reduzir a dependência de aplicativos",
      problema: `A taxa do aplicativo é ${n2(n.app)}% e consome ${brl(mc.receita * (Number(n.app) || 0) / 100)} do faturamento mensal.`,
      acao: `Incentive pedidos pelo canal próprio. A estimativa considera reduzir a taxa média em ${pct(reducao)}.`,
      impacto: mc.receita * reducao, indicador: "Taxa média do aplicativo e MC total",
    });
  }
  const maiorMC = [...mc.linhas].sort((a, b) => b.mct - a.mct)[0];
  if (maiorMC && maiorMC.mct > 0) acoes.push({ id: "marketing", prioridade: "baixa", titulo: `Priorizar ${maiorMC.nome} na divulgação`,
    problema: `${maiorMC.nome} gera a maior MC total: ${brl(maiorMC.mct)} por mês.`,
    acao: "Dê destaque a esse produto no marketing sem perder de vista capacidade e volume dos demais.",
    impacto: null, impactoTexto: "O ganho depende do volume adicional conquistado.", indicador: "MC total e volume do produto",
  });
  if (pe.resultado < 0) {
    const maiorFixo = [...n.custosFixos].filter((c) => c.tipo !== "financeira").sort((a, b) => b.valor - a.valor)[0];
    if (maiorFixo) acoes.push({ id: "fixo", prioridade: "alta", titulo: "Revisar o maior custo fixo operacional",
      problema: `O resultado é ${brl(pe.resultado)} e ${maiorFixo.descricao || "o maior custo fixo"} soma ${brl(maiorFixo.valor)} por mês.`,
      acao: "Negocie esse contrato e simule uma redução de 10% antes de comprometer a operação.",
      impacto: maiorFixo.valor * 0.10, indicador: "Resultado do mês e custos fixos",
    });
  }
  const complementos: AcaoPlano[] = [
    { id: "rotina", prioridade: "baixa", titulo: "Atualizar custos e preços todo mês", problema: `A MC média atual é ${pct(mc.mcPercMedia)} e pode mudar com insumos e taxas.`, acao: "Atualize a ficha técnica e os percentuais antes de fechar o planejamento do mês.", impacto: null, impactoTexto: "Ação preventiva, sem impacto calculado.", indicador: "MC média percentual" },
    { id: "cenarios", prioridade: "baixa", titulo: "Testar cenários antes das decisões", problema: `O resultado atual depende de ${inteiro(mc.volumeTotal)} unidades vendidas no mês.`, acao: "Simule aumento de custo e queda de volume antes de alterar preço ou estrutura.", impacto: null, impactoTexto: "Ação preventiva, sem impacto calculado.", indicador: "PE econômico e resultado nos cenários" },
    { id: "caixa", prioridade: "baixa", titulo: "Separar resultado e caixa", problema: `A depreciação mensal é ${brl(cf.depreciacao)} e os juros são ${brl(cf.financeira)}.`, acao: "Acompanhe o PE financeiro para saber o mínimo que precisa entrar no caixa.", impacto: null, impactoTexto: "Ação de acompanhamento, sem impacto calculado.", indicador: "PE financeiro" },
    { id: "metas", prioridade: "baixa", titulo: "Transformar o equilíbrio em meta semanal", problema: `O PE econômico atual é ${inteiro(pe.tipos.economico.qtdArred)} unidades por mês.`, acao: "Divida a meta mensal pelas semanas de operação e acompanhe o ritmo das vendas.", impacto: null, impactoTexto: "Ação de acompanhamento, sem impacto calculado.", indicador: "Volume vendido e PE econômico" },
  ];
  acoes.push(...complementos);
  const peso: Record<PrioridadeAcao, number> = { alta: 0, media: 1, baixa: 2 };
  return acoes.sort((a, b) => peso[a.prioridade] - peso[b.prioridade] || (b.impacto ?? 0) - (a.impacto ?? 0)).slice(0, 7);
}

