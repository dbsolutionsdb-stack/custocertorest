import { AlertTriangle, ChevronDown, Pencil } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { absorcao, analisarAbsorcao, analisarPreco, analisarResumo, classificarReferencia, cmvProduto, margemLiquida, markup, pontoEquilibrio } from "@/lib/calculos";
import { brl, pct } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { useEstado } from "./estado";
import { Cartao, Numero, Selo, Tabela, Td, Th, TituloAba } from "./ui";
import { EntendaSecao, VerAnalise } from "./explicacoes";
import { AbaEquilibrio } from "./equilibrio";
import { AbaCenarios } from "./cenarios";
import { AbaMonteCarlo } from "./montecarlo";
import { SecaoPlanoAcao } from "./plano";

const rotulo = { abaixo: "Abaixo do sugerido", adequado: "Adequado", acima: "Acima do sugerido" };
const cor = { abaixo: "bg-destructive/10 text-destructive", adequado: "bg-positivo/10 text-positivo", acima: "bg-informativo/10 text-informativo" };
const secoes = [["sec-resumo", "Resumo"], ["sec-preco", "Preço e margem"], ["sec-pe", "Ponto de equilíbrio"], ["sec-risco", "Risco"], ["sec-plano", "Plano de ação"]] as const;

export function TelaPainel() {
  const { negocio: n, mc, irPara } = useEstado();
  const pe = pontoEquilibrio(n, mc);
  const mk = markup(n, mc);
  const ab = absorcao(n, mc);
  const liquida = margemLiquida(mc, pe.resultado);
  const [risco, setRisco] = useState<"cen" | "mc">("cen");
  const [absAberto, setAbsAberto] = useState(false);
  const Linha = ({ r, v, forte }: { r: string; v: number; forte?: boolean }) => <tr className={cn(forte && "font-extrabold")}><Td>{r}</Td><Td num className={cn(forte && v < 0 && "text-destructive")}>{brl(v)}</Td></tr>;
  return (
    <div className="space-y-12">
      <div className="no-print sticky top-16 z-10 -mx-2 flex flex-nowrap items-center gap-2 overflow-x-auto bg-background/95 px-2 py-2 backdrop-blur sm:flex-wrap sm:overflow-visible">
        {secoes.map(([id, r]) => <button key={id} onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })} className="shrink-0 whitespace-nowrap rounded-full bg-card px-4 py-1.5 text-sm font-bold shadow-suave hover:text-primary">{r}</button>)}
        <Button size="sm" variant="ghost" className="shrink-0 sm:ml-auto" onClick={() => irPara("assistente")}><Pencil className="size-4" /> Editar dados</Button>
      </div>

      <section id="sec-resumo" className="ocultar-no-plano scroll-mt-32">
        <div className="mb-5 grid grid-cols-1 items-end gap-3 sm:flex sm:flex-wrap sm:justify-between">
          <div className="min-w-0"><h1 className="mb-1 break-words text-2xl font-extrabold sm:text-3xl">{n.nome || "Seu negócio"}</h1><p className="text-muted-foreground">Resumo do mês com os dados atuais.</p></div>
          <div className="no-print flex min-w-0 flex-wrap items-center gap-3"><EntendaSecao titulo="Resumo do negócio" mostra="Faturamento, margem de contribuição, resultado, ponto de equilíbrio e folga das vendas em uma visão única." importancia="Estes números mostram se as vendas atuais cobrem todos os gastos e quanta folga existe antes do prejuízo." calculo="Entram preços, volumes, custos variáveis, impostos, taxas, custos fixos, depreciação e juros. Não há estoque inicial ou final." aula="Aulas 14 e 16: ponto de equilíbrio, relação CVL e margem de contribuição." /><VerAnalise analise={analisarResumo(n, mc)} /></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Numero rotulo="Faturamento estimado" valor={brl(mc.receita)} ajuda={`Soma de preço × volume de todos os produtos. Hoje são ${brl(mc.receita)}. Como referência interna, o PE econômico exige ${brl(pe.tipos.economico.valor)} em vendas.`} />
          <Numero rotulo="Margem de contribuição total" valor={brl(mc.mcTotal)} ajuda={`É o que sobra das vendas depois dos custos e despesas variáveis. Cálculo: faturamento menos CV e DV. Os ${brl(mc.mcTotal)} atuais devem cobrir ${brl(ab.cfTotal)} de fixos.`} />
          <Numero rotulo="MC média %" valor={pct(mc.mcPercMedia)} selo={classificarReferencia("mc", mc.mcPercMedia)} ajuda={`Percentual médio que cada real vendido deixa para os fixos e o lucro. Cálculo: MC total ÷ faturamento. ${classificarReferencia("mc", mc.mcPercMedia).leitura}`} />
          <Numero rotulo="Resultado do mês" valor={brl(pe.resultado)} detalhe={`Margem líquida ${pct(liquida)}`} selo={classificarReferencia("margemLiquida", liquida)} tom={pe.resultado >= 0 ? "bom" : "ruim"} ajuda={`É o lucro ou prejuízo depois de todos os custos e despesas. Cálculo: MC total menos custos fixos. ${classificarReferencia("margemLiquida", liquida).leitura}`} />
          <Numero rotulo="PE econômico" valor={brl(pe.tipos.economico.valor)} tom="destaque" ajuda={`Faturamento mínimo para cobrir todos os custos, inclusive juros e depreciação. Cálculo: custos fixos econômicos ÷ MC% média. O faturamento atual está ${brl(mc.receita - pe.tipos.economico.valor)} acima desse ponto.`} />
          <Numero rotulo="Margem de segurança" valor={pct(pe.margemSeguranca)} selo={classificarReferencia("seguranca", pe.margemSeguranca)} tom={pe.margemSeguranca >= 0 ? "bom" : "ruim"} ajuda={`Quanto o faturamento pode cair antes do prejuízo. Cálculo: faturamento menos PE econômico, dividido pelo faturamento. ${classificarReferencia("seguranca", pe.margemSeguranca).leitura}`} />
        </div>
      </section>

      <section id="sec-preco" className="ocultar-no-plano scroll-mt-32 space-y-4">
        <TituloAba titulo="Preço e margem" sub={mk.possivel ? `Markup multiplicador ${mk.multiplicador.toFixed(2).replace(".", ",")} sobre o custo variável.` : "Markup sobre o custo variável."} memoria="mem-markup" acao={<><EntendaSecao titulo="Preço e margem" mostra="Margem unitária e total, CMV, preço sugerido e comparação entre custeio variável e absorção." importancia="Ajuda a escolher preços e produtos prioritários sem confundir rateio contábil com contribuição real." calculo="Entram preço, custo variável, taxas sobre a venda, volume e custos fixos no markup. Juros não entram no rateio da absorção." aula="Aula 16: margem de contribuição, mix e formação de preços. Comparação com custeio por absorção." /><VerAnalise analise={analisarPreco(n, mc)} /></>} />
        <Cartao>
          {!mk.possivel && <div className="mb-4 flex items-center gap-3 rounded-xl bg-destructive/10 p-4 text-destructive"><AlertTriangle className="size-5 shrink-0" />Markup impossível: a soma das taxas ({pct(mk.soma)}) é maior ou igual a 100%.</div>}
          <p className="mb-3 text-xs text-muted-foreground sm:hidden">Deslize a tabela para o lado para comparar todos os indicadores.</p>
          <Tabela>
            <thead><tr>
              <Th ajuda="Item cadastrado no cardápio. O mix considera o volume mensal informado.">Produto</Th>
              <Th className="text-right" ajuda="Preço praticado por unidade. Compare com o sugerido para avaliar espaço de reajuste.">Preço atual</Th>
              <Th className="text-right" ajuda="Gasto que ocorre a cada unidade vendida. Não inclui rateio de custos fixos.">Custo variável</Th>
              <Th className="text-right" ajuda="Cálculo: preço menos custo variável menos despesas variáveis. Deve ser positiva e contribuir para cobrir os fixos.">MC unitária</Th>
              <Th className="text-right" ajuda="Cálculo: MC unitária ÷ preço. A referência de alimentação considera abaixo de 40% baixa, 40% a 55% adequada e acima de 55% alta.">MC%</Th>
              <Th className="text-right" ajuda="Cálculo: MC unitária × volume mensal. Mostra quais produtos mais sustentam os custos fixos no mix atual.">MC total</Th>
              <Th className="text-right" ajuda="Cálculo: custo variável ÷ preço. Até 35% é bom, 35% a 45% pede atenção e acima de 45% é alto.">CMV</Th>
              <Th className="text-right" ajuda="Cálculo: custo variável × multiplicador do markup. Considera taxas, peso dos fixos e lucro desejado.">Preço sugerido</Th>
              <Th ajuda="Compara o preço atual com o sugerido. Até 5% para baixo aparece como abaixo; entre 5% para baixo e 5% para cima aparece adequado.">Status</Th>
            </tr></thead>
            <tbody>{mc.linhas.map((l, i) => { const m = mk.linhas[i]; const cmv = cmvProduto(l.preco, l.cv); return (
              <tr key={l.id}><Td className="font-bold">{l.nome}</Td><Td num>{brl(l.preco)}</Td><Td num>{brl(l.cv)}</Td><Td num className="font-bold">{brl(l.mcu)}</Td><Td num><div className="flex items-center justify-end gap-2">{pct(l.mcp)}<Selo classe={classificarReferencia("mc", l.mcp)} /></div></Td><Td num>{brl(l.mct)}</Td><Td num><div className="flex items-center justify-end gap-2">{pct(cmv)}<Selo classe={classificarReferencia("cmv", cmv)} /></div></Td><Td num>{mk.possivel ? brl(m?.sugerido ?? NaN) : "n/d"}</Td>
                <Td>{mk.possivel && m && <span className={cn("whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold", cor[m.status])}>{rotulo[m.status]}</span>}</Td></tr>); })}</tbody>
          </Tabela>
        </Cartao>
        <div className="rounded-2xl bg-card shadow-suave">
          <button className="flex w-full items-center justify-between px-6 py-5 text-left" onClick={() => setAbsAberto(!absAberto)} aria-expanded={absAberto}>
            <span className="text-lg font-extrabold">Variável × Absorção</span><ChevronDown className={cn("size-5 transition", absAberto && "rotate-180")} />
          </button>
          {absAberto && (
            <div className="px-6 pb-6">
              <div className="no-print mb-4 flex justify-end"><VerAnalise analise={analisarAbsorcao(n, mc)} /></div>
              <p className="mb-4 text-sm text-muted-foreground">Na absorção são rateados por volume apenas os custos fixos não financeiros ({brl(ab.rateavel)}); os juros ({brl(ab.financeira)}) entram na DRE como despesa financeira.</p>
              <div className="grid gap-6 md:grid-cols-2">
                <div><h4 className="mb-2 font-extrabold">Custeio variável</h4><Tabela><tbody>
                  <Linha r="Receita" v={mc.receita} /><Linha r="(−) Custos variáveis" v={-mc.cvTotal} /><Linha r="(−) Despesas variáveis" v={-mc.dvTotal} />
                  <Linha r="(=) Margem de contribuição" v={mc.mcTotal} forte /><Linha r="(−) Custos e despesas fixas" v={-ab.cfTotal} /><Linha r="(=) Resultado" v={ab.resultadoVariavel} forte />
                </tbody></Tabela></div>
                <div><h4 className="mb-2 font-extrabold">Custeio por absorção</h4><Tabela><tbody>
                  <Linha r="Receita" v={mc.receita} /><Linha r="(−) Custo dos produtos (CV + fixo rateado)" v={-ab.custoProdutosAbs} /><Linha r="(−) Despesas variáveis" v={-mc.dvTotal} />
                  <Linha r="(=) Resultado operacional" v={ab.resultadoOperacionalAbs} forte /><Linha r="(−) Despesas financeiras (juros)" v={-ab.financeira} /><Linha r="(=) Resultado" v={ab.resultadoAbs} forte />
                </tbody></Tabela></div>
              </div>
              <p className="mt-4 rounded-xl bg-muted p-4 text-sm">Como toda a produção do mês é vendida, o resultado é o mesmo nos dois métodos. A diferença está na informação para decisão: na absorção, o custo unitário depende do critério de rateio e muda se o volume mudar, enquanto a margem de contribuição não depende de rateio. Por isso o custeio variável é usado como base deste sistema.</p>
            </div>
          )}
        </div>
      </section>

      <section id="sec-pe" className="ocultar-no-plano scroll-mt-32"><AbaEquilibrio /></section>

      <section id="sec-risco" className="ocultar-no-plano scroll-mt-32">
        <div className="mb-3 grid grid-cols-1 items-center gap-3 sm:flex sm:flex-wrap sm:justify-between"><h2 className="min-w-0 text-2xl font-extrabold">Risco</h2><EntendaSecao titulo="Risco" mostra="Cenários definidos por você e muitos meses simulados com variações de custo, volume e preço." importancia="Ajuda a preparar metas e caixa para resultados diferentes do esperado, em vez de olhar apenas uma previsão." calculo="Cenários usam suas variações. Monte Carlo usa distribuições normais, semente editável e todos os custos fixos econômicos. O mix de produtos é mantido." aula="Aulas 14 e 15: análise de parâmetros, simulação Monte Carlo e padronização z." /></div>
        <div className="no-print mb-5 inline-flex rounded-full bg-card p-1 shadow-suave" role="tablist">
          {([["cen", "Cenários"], ["mc", "Monte Carlo"]] as const).map(([k, r]) => <button key={k} role="tab" aria-selected={risco === k} onClick={() => setRisco(k)} className={cn("rounded-full px-5 py-2 text-sm font-bold", risco === k ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>{r}</button>)}
        </div>
        {risco === "cen" ? <AbaCenarios /> : <AbaMonteCarlo />}
      </section>
      <SecaoPlanoAcao />
    </div>
  );
}
