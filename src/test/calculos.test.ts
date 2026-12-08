import { describe, it, expect } from "vitest";
import { negocioExemplo, cardapioExemplo, cenariosExemplo, mcExemplo } from "../lib/exemplo";
import { margemContribuicao, custosFixos, absorcao, markup, pontoEquilibrio, desvioAmostral, phi, monteCarlo, cenarios, classificarReferencia, gerarPlanoAcao, impactoReajustes, REFERENCIAS } from "../lib/calculos";

const n = negocioExemplo(), p = cardapioExemplo();
const mc = margemContribuicao(n, p);
describe("CustoCerto", () => {
  it("MCu da calabresa = 55 − 18 − 11,55", () => { expect(mc.linhas[0]!.mcu).toBeCloseTo(25.45, 6); });
  it("custos fixos totalizam 44.000 e rateio de absorção exclui juros (43.000)", () => {
    expect(custosFixos(n).total).toBe(44000);
    expect(absorcao(n, mc).rateavel).toBe(43000);
  });
  it("resultado igual nos dois métodos com juros na DRE", () => {
    const a = absorcao(n, mc);
    expect(a.resultadoAbs).toBeCloseTo(a.resultadoVariavel, 6);
  });
  it("markup impossível com soma ≥ 100%", () => { expect(markup({ ...n, lucro: 90 }, mc).possivel).toBe(false); });
  it("PE tipos: operacional sem financeira, financeiro sem depreciação", () => {
    const pe = pontoEquilibrio(n, mc);
    expect(pe.tipos.operacional.fixo).toBe(43000);
    expect(pe.tipos.financeiro.fixo).toBe(42800);
  });
  it("desvio amostral divide por n−1", () => { expect(desvioAmostral([1, 2, 3])).toBeCloseTo(1, 9); });
  it("Φ(0)=0,5 e Φ(−1,96)≈0,025", () => { expect(phi(0)).toBeCloseTo(0.5, 6); expect(phi(-1.96)).toBeCloseTo(0.025, 3); });
  it("Monte Carlo reproduzível com mesma semente", () => {
    const a = monteCarlo(n, p, { ...mcExemplo(), n: 2000 }), b = monteCarlo(n, p, { ...mcExemplo(), n: 2000 });
    expect(a.mu).toBe(b.mu);
  });
  it("cenário pessimista tem PE maior", () => {
    const c = cenarios(n, p, cenariosExemplo()).lista;
    expect(c[0]!.peQtd).toBeGreaterThan(c[1]!.peQtd);
  });
});

describe("Referências de alimentação", () => {
  it("MC% usa 40% e 55% como limites", () => {
    expect(classificarReferencia("mc", 0.39).faixa).toBe("Baixa");
    expect(classificarReferencia("mc", REFERENCIAS.mc.baixa).faixa).toBe("Adequada");
    expect(classificarReferencia("mc", REFERENCIAS.mc.adequada).faixa).toBe("Adequada");
    expect(classificarReferencia("mc", 0.551).faixa).toBe("Alta");
  });
  it("margem de segurança usa 10% e 25% como limites", () => {
    expect(classificarReferencia("seguranca", 0.09).faixa).toBe("Crítica");
    expect(classificarReferencia("seguranca", 0.10).faixa).toBe("Atenção");
    expect(classificarReferencia("seguranca", 0.25).faixa).toBe("Atenção");
    expect(classificarReferencia("seguranca", 0.251).faixa).toBe("Confortável");
  });
  it("probabilidade de prejuízo usa 5% e 20% como limites", () => {
    expect(classificarReferencia("prejuizo", 0.049).faixa).toBe("Baixo risco");
    expect(classificarReferencia("prejuizo", 0.05).faixa).toBe("Moderado");
    expect(classificarReferencia("prejuizo", 0.20).faixa).toBe("Moderado");
    expect(classificarReferencia("prejuizo", 0.201).faixa).toBe("Alto risco");
  });
  it("margem líquida usa 5% e 15% como limites", () => {
    expect(classificarReferencia("margemLiquida", 0.049).faixa).toBe("Baixa");
    expect(classificarReferencia("margemLiquida", 0.05).faixa).toBe("Saudável");
    expect(classificarReferencia("margemLiquida", 0.15).faixa).toBe("Saudável");
    expect(classificarReferencia("margemLiquida", 0.151).faixa).toBe("Muito boa");
  });
  it("CMV usa 35% e 45% como limites", () => {
    expect(classificarReferencia("cmv", 0.35).faixa).toBe("Bom");
    expect(classificarReferencia("cmv", 0.351).faixa).toBe("Atenção");
    expect(classificarReferencia("cmv", 0.45).faixa).toBe("Atenção");
    expect(classificarReferencia("cmv", 0.451).faixa).toBe("Alto");
  });
});

describe("Plano de ação por regras", () => {
  const risco = monteCarlo(n, p, mcExemplo());
  const plano = gerarPlanoAcao(n, p, risco);
  it("gera de 4 a 7 ações e inclui os problemas do exemplo", () => {
    expect(plano.length).toBeGreaterThanOrEqual(4);
    expect(plano.length).toBeLessThanOrEqual(7);
    expect(plano.some((a) => a.id === "precos")).toBe(true);
    expect(plano.some((a) => a.id === "cmv")).toBe(true);
    expect(plano.some((a) => a.id === "seguranca")).toBe(true);
    expect(plano.some((a) => a.id === "reserva")).toBe(true);
  });
  it("impacto do reajuste usa diferença de preço × volume × percentual líquido", () => {
    const mk = markup(n, mc);
    const esperado = mc.linhas.reduce((s, l, i) => s + Math.max(0, (mk.linhas[i]?.sugerido ?? l.preco) - l.preco) * l.volume * (1 - mc.pv), 0);
    expect(impactoReajustes(n, mc).total).toBeCloseTo(esperado, 6);
    expect(plano.find((a) => a.id === "precos")?.impacto).toBeCloseTo(esperado, 6);
  });
  it("CMV alto estima levar o refrigerante a 45%: impacto de R$ 490", () => {
    expect(plano.find((a) => a.id === "cmv")?.impacto).toBeCloseTo(490, 6);
  });
  it("taxa de app alta estima ganho de 2 pontos percentuais sobre a receita", () => {
    expect(plano.find((a) => a.id === "app")?.impacto).toBeCloseTo(mc.receita * 0.02, 6);
  });
  it("margem de segurança baixa gera ação com impacto positivo", () => {
    expect((plano.find((a) => a.id === "seguranca")?.impacto ?? 0)).toBeGreaterThan(0);
  });
  it("mesmo sem produtos, mantém entre 4 e 7 ações", () => {
    const basico = gerarPlanoAcao({ ...n, app: 0 }, [], null);
    expect(basico.length).toBeGreaterThanOrEqual(4);
    expect(basico.length).toBeLessThanOrEqual(7);
  });
});
