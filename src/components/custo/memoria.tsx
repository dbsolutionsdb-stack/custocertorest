import type { ReactNode } from "react";
import { absorcao, analisarAbsorcao, analisarCenarios, analisarGraficoPE, analisarMonteCarlo, analisarPE, analisarPreco, analisarResumo, cenarios, custosFixos, gerarPlanoAcao, markup, monteCarlo, pontoEquilibrio, REFERENCIAS } from "@/lib/calculos";
import { brl, inteiro, n2, pct } from "@/lib/formato";
import { useEstado } from "./estado";
import { TituloAba } from "./ui";

function Formula({ f, termos, calc }: { f: string; termos: string; calc: ReactNode }) {
  return (
    <div className="cartao border-b py-3 last:border-0">
      <div className="text-base font-extrabold text-primary">{f}</div>
      <div className="mt-1 text-sm text-muted-foreground">{termos}</div>
      <div className="mt-2 rounded-xl bg-muted px-3 py-2 text-sm tabular-nums [overflow-wrap:anywhere]">{calc}</div>
    </div>
  );
}
function Secao({ id, titulo, aula, children }: { id: string; titulo: string; aula: string; children: ReactNode }) {
  return (
    <details id={id} className="memoria-secao group scroll-mt-24 rounded-2xl bg-card shadow-suave">
      <summary className="flex cursor-pointer list-none flex-col gap-2 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"><span className="min-w-0 text-lg font-extrabold">{titulo}</span><span className="shrink-0 text-xs font-semibold text-muted-foreground">{aula} <span className="ml-2 inline-block transition group-open:rotate-180">▾</span></span></summary>
      <div className="min-w-0 px-4 pb-5 sm:px-6">{children}</div>
    </details>
  );
}

export function AbaMemoria() {
  const { negocio: n, produtos, mc, pCen, pMC, resMC } = useEstado();
  const cf = custosFixos(n);
  const p = mc.linhas[0];
  const mk = markup(n, mc);
  const ab = absorcao(n, mc);
  const a0 = ab.linhas[0];
  const pe = pontoEquilibrio(n, mc);
  const cen = cenarios(n, produtos, pCen);
  const risco = resMC ?? monteCarlo(n, produtos, pMC);
  const plano = gerarPlanoAcao(n, produtos, risco);
  const analises = [analisarResumo(n, mc), analisarPreco(n, mc), analisarAbsorcao(n, mc), analisarPE(n, mc), analisarGraficoPE(n, mc), analisarCenarios(n, produtos, pCen), analisarMonteCarlo(risco)];
  const pv = mc.pv;
  return (
    <div className="space-y-6">
      <TituloAba titulo="Memória de cálculo" sub={`Fórmulas com os números atuais. Exemplo: ${p?.nome ?? "primeiro produto"}.`} />
      {p && <Secao id="mem-mc" titulo="1. Custo variável, despesa variável e margem de contribuição" aula="Aula 16: Margem de Contribuição e Mix">
        <Formula f="CV = custo variável por unidade" termos="Informado no cadastro do produto." calc={`CV = ${n2(p.cv)}`} />
        <Formula f="DV = PV × (Impostos + App + Cartão)" termos="PV: preço de venda; DV: despesa variável unitária." calc={`DV = ${n2(p.preco)} × (${n2(n.impostos)}% + ${n2(n.app)}% + ${n2(n.cartao)}%) = ${n2(p.preco)} × ${pct(pv)} = ${n2(p.dv)}`} />
        <Formula f="MCu = PV − CV − DV" termos="MCu: margem de contribuição unitária." calc={`MCu = ${n2(p.preco)} − ${n2(p.cv)} − ${n2(p.dv)} = ${n2(p.mcu)}`} />
        <Formula f="MC% = MCu / PV" termos="Margem de contribuição percentual." calc={`MC% = ${n2(p.mcu)} / ${n2(p.preco)} = ${pct(p.mcp)}`} />
        <Formula f="MC total = MCu × Volume" termos="Contribuição do produto no mês." calc={`MC total = ${n2(p.mcu)} × ${inteiro(p.volume)} = ${brl(p.mct)}  ·  Σ todos = ${brl(mc.mcTotal)}`} />
        <Formula f="Mix = Volume do produto / Volume total" termos="Participação no mix." calc={`Mix = ${inteiro(p.volume)} / ${inteiro(mc.volumeTotal)} = ${pct(p.mix)}`} />
      </Secao>}
      {a0 && p && <Secao id="mem-abs" titulo="2. Custeio por absorção (comparação)" aula="Aulas de Custeio por Absorção × Variável">
        <Formula f="Base de rateio = Custos fixos − Despesas financeiras" termos="Juros não são custo de produção: vão direto para a DRE como despesa financeira." calc={`Base = ${brl(cf.total)} − ${brl(cf.financeira)} = ${brl(ab.rateavel)}`} />
        <Formula f="Rateio unit. = Base × (Vol. produto / Vol. total) / Vol. produto" termos="Critério de rateio: volume vendido." calc={`Rateio = ${n2(ab.rateavel)} × ${pct(p.mix)} / ${inteiro(p.volume)} = ${n2(a0.rateioUnit)}`} />
        <Formula f="Custo unit. absorção = CV + Rateio unit." termos="" calc={`= ${n2(a0.cv)} + ${n2(a0.rateioUnit)} = ${n2(a0.custoAbs)}`} />
        <Formula f="Lucro unit. absorção = PV − DV − Custo absorção" termos="" calc={`= ${n2(p.preco)} − ${n2(p.dv)} − ${n2(a0.custoAbs)} = ${n2(a0.lucroAbs)}`} />
        <Formula f="Resultado absorção = Receita − Custo produtos − DV − Juros" termos="Igual ao resultado do custeio variável, pois toda a produção é vendida." calc={`= ${brl(mc.receita)} − ${brl(ab.custoProdutosAbs)} − ${brl(mc.dvTotal)} − ${brl(ab.financeira)} = ${brl(ab.resultadoAbs)} (variável: ${brl(ab.resultadoVariavel)})`} />
        <p className="mt-2 text-sm">Por que custeio variável: a margem de contribuição não depende de rateio. Na absorção o custo unitário muda com o volume e com o critério escolhido, o que pode distorcer decisões de preço e de mix.</p>
      </Secao>}
      <Secao id="mem-markup" titulo="3. Markup" aula="Bruni e Famá (2019): Formação de Preços">
        <Formula f="G + I×P + L×P = P  ⇒  P = G / [1 − (I + L)]" termos="G: custo variável (gasto); I: taxas sobre o preço (impostos, app, cartão, fixos); L: lucro desejado; P: preço." calc={`I + L = ${pct(pv)} + ${pct(mk.pctFixo)} + ${pct(n.lucro / 100)} = ${pct(mk.soma)}`} />
        <Formula f="% CF sobre a venda = Custos fixos / Faturamento" termos="Converte os custos fixos em percentual sobre o preço." calc={`= ${brl(mk.cf)} / ${brl(mc.receita)} = ${pct(mk.pctFixo)}`} />
        <Formula f="Markup divisor = 1 − Σ taxas;  multiplicador = 1 / divisor" termos="" calc={`divisor = 1 − ${n2(mk.soma)} = ${n2(mk.divisor)};  multiplicador = ${mk.possivel ? n2(mk.multiplicador) : "impossível (Σ ≥ 100%)"}`} />
        {p && <Formula f="Preço sugerido = CV × multiplicador" termos="" calc={mk.possivel ? `= ${n2(p.cv)} × ${n2(mk.multiplicador)} = ${brl(mk.linhas[0]?.sugerido ?? 0)}` : "não calculado"} />}
      </Secao>
      <Secao id="mem-pe" titulo="4. Ponto de equilíbrio" aula="Aula 14: Análise do Ponto de Equilíbrio e Relação CVL">
        <Formula f="MC média = Σ (MCu × Mix)" termos="Margem média ponderada pelo mix." calc={`= ${mc.linhas.map((l) => `${n2(l.mcu)}×${n2(l.mix)}`).join(" + ")} = ${brl(mc.mcMedia)}`} />
        <Formula f="MC% média = MC total / Faturamento" termos="" calc={`= ${brl(mc.mcTotal)} / ${brl(mc.receita)} = ${pct(mc.mcPercMedia)}`} />
        <Formula f="CF operacional = CF − Desp. financeiras; econômico = CF; financeiro = CF − Depreciação" termos="" calc={`op. ${brl(pe.tipos.operacional.fixo)} · econ. ${brl(pe.tipos.economico.fixo)} · fin. ${brl(pe.tipos.financeiro.fixo)}`} />
        <Formula f="PE (un) = CF / MC média;  PE (R$) = CF / MC% média" termos="Econômico como exemplo; quantidade arredondada para cima." calc={`PE = ${n2(cf.economico)} / ${n2(mc.mcMedia)} = ${n2(pe.tipos.economico.qtd)} → ${inteiro(pe.tipos.economico.qtdArred)} un;  ${n2(cf.economico)} / ${pct(mc.mcPercMedia)} = ${brl(pe.tipos.economico.valor)}`} />
        {p && <Formula f="PE do produto = PE total × Mix" termos="" calc={`= ${n2(pe.tipos.economico.qtd)} × ${pct(p.mix)} = ${inteiro(pe.tipos.economico.porProduto[0]?.qtd ?? 0)} un`} />}
        <Formula f="MS = (Faturamento − PE econômico R$) / Faturamento" termos="Margem de segurança." calc={`= (${brl(mc.receita)} − ${brl(pe.tipos.economico.valor)}) / ${brl(mc.receita)} = ${pct(pe.margemSeguranca)}`} />
        <Formula f="GAO = MC total / Resultado" termos="Grau de alavancagem operacional." calc={`= ${brl(mc.mcTotal)} / ${brl(pe.resultado)} = ${n2(pe.gao)}`} />
      </Secao>
      <Secao id="mem-cen" titulo="5. Análise de variação de parâmetros" aula="Aula 14: slide 35">
        <Formula f="CV′ = CV × (1 + Δ)" termos="Δ pessimista e otimista; volume pode variar também." calc={`Δ pessimista = ${n2(pCen.custoPess)}% · Δ otimista = ${n2(pCen.custoOtim)}% · volume ${n2(pCen.volPess)}% / ${n2(pCen.volOtim)}%`} />
        <Formula f="x̄ = Σx / n;  s = √[Σ(x − x̄)² / (n − 1)]" termos="Média e desvio padrão amostral (DESVPAD.A), n = 3 cenários." calc={`PE (un): ${cen.lista.map((c) => inteiro(c.peQtd)).join(", ")} → x̄ = ${n2(cen.estatisticas.peQtd.media)}, s = ${n2(cen.estatisticas.peQtd.desvio)}`} />
      </Secao>
      <Secao id="mem-smc" titulo="6. Simulação Monte Carlo" aula="Aulas 14 e 15: SMC e padronização z">
        <Formula f="Fator ~ N(1, σ);  Z = √(−2 ln U₁) · cos(2π U₂)" termos="Box Muller com gerador de semente fixa; fatores negativos truncados em zero; mesmo fator para todos os produtos (mix mantido). Custo = custo variável por unidade." calc={`σ custo ${n2(pMC.dpCusto)}% · σ volume ${n2(pMC.dpVolume)}% · σ preço ${n2(pMC.dpPreco)}% · semente ${pMC.semente} · ${inteiro(pMC.n)} iterações`} />
        <Formula f="Resultado = Receita·fp·fv × (1 − %DV) − CV·fc·fv − CF" termos="Calculado em cada iteração, junto com o PE econômico em valor = CF / MC%." calc={`base: receita ${brl(mc.receita)}, CV ${brl(mc.cvTotal)}, %DV ${pct(pv)}, CF ${brl(cf.economico)}`} />
        <Formula f="P(prejuízo) empírica = nº(resultado < 0) / N;  z = (0 − µ) / σ;  P = Φ(z)" termos="Φ pela função erro (Abramowitz e Stegun 7.1.26)." calc={resMC ? `${inteiro(resMC.prejuizos)} / ${inteiro(resMC.n)} = ${pct(resMC.probEmpirica)};  z = (0 − ${n2(resMC.mu)}) / ${n2(resMC.sigma)} = ${n2(resMC.z)};  Φ(z) = ${pct(resMC.probNormal)}` : "Rode a simulação na aba 6 para ver os números."} />
      </Secao>
      <Secao id="mem-analises" titulo="7. Análises automáticas e faixas de referência" aula="Aulas 14, 15 e 16: interpretação para decisão">
        <div className="mb-5 rounded-2xl bg-muted p-4 text-sm leading-6">
          <strong className="mb-2 block text-primary">Faixas usadas nas leituras</strong>
          <p>MC%: abaixo de {pct(REFERENCIAS.mc.baixa)} baixa · de {pct(REFERENCIAS.mc.baixa)} a {pct(REFERENCIAS.mc.adequada)} adequada · acima disso alta.</p>
          <p>Margem de segurança: abaixo de {pct(REFERENCIAS.seguranca.critica)} crítica · de {pct(REFERENCIAS.seguranca.critica)} a {pct(REFERENCIAS.seguranca.atencao)} atenção · acima disso confortável.</p>
          <p>Probabilidade de prejuízo: abaixo de {pct(REFERENCIAS.prejuizo.baixo)} baixo risco · de {pct(REFERENCIAS.prejuizo.baixo)} a {pct(REFERENCIAS.prejuizo.moderado)} moderado · acima disso alto.</p>
          <p>Margem líquida: abaixo de {pct(REFERENCIAS.margemLiquida.baixa)} baixa · de {pct(REFERENCIAS.margemLiquida.baixa)} a {pct(REFERENCIAS.margemLiquida.saudavel)} saudável · acima disso muito boa.</p>
          <p>CMV: até {pct(REFERENCIAS.cmv.bom)} bom · de {pct(REFERENCIAS.cmv.bom)} a {pct(REFERENCIAS.cmv.atencao)} atenção · acima disso alto.</p>
        </div>
        {analises.map((a) => <div key={a.titulo} className="cartao mb-4 rounded-2xl border p-4 last:mb-0"><h3 className="mb-2 font-extrabold text-primary">{a.titulo}</h3>{a.paragrafos.map((texto) => <p key={texto} className="mb-2 text-sm leading-6 last:mb-0">{texto}</p>)}</div>)}
      </Secao>
      <Secao id="mem-plano" titulo="8. Plano de ação e regras de priorização" aula="Aplicação integrada das aulas 14, 15 e 16">
        <div className="mb-5 rounded-2xl bg-muted p-4 text-sm leading-6">
          <strong className="mb-2 block text-primary">Como as ações são escolhidas</strong>
          <p>Preço abaixo do sugerido gera reajuste com impacto = diferença de preço × volume × (1 menos percentuais variáveis).</p>
          <p>CMV acima de {pct(REFERENCIAS.cmv.atencao)} gera revisão de insumos ou ficha técnica. Margem de segurança abaixo de {pct(REFERENCIAS.margemSegurancaAlvo)} calcula as unidades extras para chegar a {pct(REFERENCIAS.margemSegurancaAlvo)}.</p>
          <p>Probabilidade de prejuízo acima de {pct(REFERENCIAS.prejuizo.baixo)} sugere reserva pelo percentil 5% negativo. Taxa de app acima de {pct(REFERENCIAS.appAlto)} gera ação para o canal próprio, simulando redução de {pct(REFERENCIAS.reducaoAppSimulada)} na taxa média.</p>
          <p>O produto com maior MC total ganha prioridade no marketing. As ações são ordenadas por prioridade e impacto, com no máximo 7 itens.</p>
        </div>
        {plano.map((a, i) => <div key={a.id} className="cartao mb-4 rounded-2xl border p-4 last:mb-0">
          <h3 className="font-extrabold text-primary">{i + 1}. {a.titulo} · prioridade {a.prioridade}</h3>
          <p className="mt-2 text-sm leading-6"><strong>Problema: </strong>{a.problema}</p>
          <p className="mt-1 text-sm leading-6"><strong>Ação: </strong>{a.acao}</p>
          <p className="mt-1 text-sm leading-6"><strong>Impacto: </strong>{a.impacto === null ? "não calculado" : brl(a.impacto)}{a.impactoTexto ? ` · ${a.impactoTexto}` : ""}</p>
          <p className="mt-1 text-sm leading-6"><strong>Acompanhar: </strong>{a.indicador}</p>
        </div>)}
      </Secao>
    </div>
  );
}
