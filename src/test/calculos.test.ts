import { describe, it, expect } from "vitest";
import { negocioExemplo, cardapioExemplo, cenariosExemplo, mcExemplo } from "../lib/exemplo";
import { margemContribuicao, custosFixos, absorcao, markup, pontoEquilibrio, desvioAmostral, phi, monteCarlo, cenarios } from "../lib/calculos";

const n = negocioExemplo(), p = cardapioExemplo();
const mc = margemContribuicao(n, p);
describe("CustoCerto", () => {
  it("MCu da calabresa = 55 − 18 − 11,55", () => { expect(mc.linhas[0]!.mcu).toBeCloseTo(25.45, 6); });
  it("custos fixos totalizam 20.800 e rateio de absorção exclui juros (20.300)", () => {
    expect(custosFixos(n).total).toBe(20800);
    expect(absorcao(n, mc).rateavel).toBe(20300);
  });
  it("resultado igual nos dois métodos com juros na DRE", () => {
    const a = absorcao(n, mc);
    expect(a.resultadoAbs).toBeCloseTo(a.resultadoVariavel, 6);
  });
  it("mark-up impossível com soma ≥ 100%", () => { expect(markup({ ...n, lucro: 90 }, mc).possivel).toBe(false); });
  it("PE tipos: operacional sem financeira, financeiro sem depreciação", () => {
    const pe = pontoEquilibrio(n, mc);
    expect(pe.tipos.operacional.fixo).toBe(20300);
    expect(pe.tipos.financeiro.fixo).toBe(20200);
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
