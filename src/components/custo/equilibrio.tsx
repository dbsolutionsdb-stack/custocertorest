import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { analisarGraficoPE, analisarPE, classificarReferencia, curvaCVL, pontoEquilibrio } from "@/lib/calculos";
import { brl, inteiro, n2, pct } from "@/lib/formato";
import { useIsMobile } from "@/hooks/use-mobile";
import { useEstado } from "./estado";
import { Cartao, Numero, Tabela, Td, Th, TituloAba } from "./ui";
import { EntendaSecao, VerAnalise } from "./explicacoes";

const nomes = { operacional: "Operacional", economico: "Econômico", financeiro: "Financeiro" } as const;
export function AbaEquilibrio() {
  const { negocio: n, mc } = useEstado();
  const pe = pontoEquilibrio(n, mc);
  const curva = curvaCVL(n, mc);
  const peQ = pe.tipos.economico.qtd;
  const mobile = useIsMobile();
  return (
    <div className="space-y-6">
      <TituloAba titulo="Ponto de equilíbrio" sub="Margem de contribuição média ponderada pelo mix de produtos." memoria="mem-pe" acao={<><EntendaSecao titulo="Ponto de equilíbrio" mostra="O mínimo de vendas para cobrir os gastos, em reais e unidades, com três visões de custo." importancia="Mostra a meta mínima e a folga atual, ajudando a decidir volume, estrutura de custos e caixa." calculo="O operacional exclui juros. O econômico inclui todos os fixos. O financeiro exclui depreciação. Todos usam a MC média do mix atual." aula="Aula 14: análise do ponto de equilíbrio e relação custo, volume e lucro." /><VerAnalise analise={analisarPE(n, mc)} /></>} />
      <div className="grid gap-4 md:grid-cols-4">
        <Numero rotulo="MC média ponderada" valor={brl(mc.mcMedia)} detalhe="por unidade" ajuda={`Média das MC unitárias ponderada pelo mix. Cálculo: soma de MCu × mix. Hoje cada unidade média contribui ${brl(mc.mcMedia)} para os fixos.`} />
        <Numero rotulo="MC% média" valor={pct(mc.mcPercMedia)} selo={classificarReferencia("mc", mc.mcPercMedia)} ajuda={`Cálculo: MC total ÷ faturamento. ${classificarReferencia("mc", mc.mcPercMedia).leitura}`} />
        <Numero rotulo="Margem de segurança" valor={pct(pe.margemSeguranca)} selo={classificarReferencia("seguranca", pe.margemSeguranca)} tom={pe.margemSeguranca >= 0 ? "bom" : "ruim"} ajuda={`Cálculo: faturamento menos PE econômico, dividido pelo faturamento. ${classificarReferencia("seguranca", pe.margemSeguranca).leitura}`} />
        <Numero rotulo="Alavancagem operacional (GAO)" valor={n2(pe.gao)} detalhe={`Resultado do mês: ${brl(pe.resultado)}`} ajuda={`Cálculo: MC total ÷ resultado. O valor ${n2(pe.gao)} indica a sensibilidade do resultado a variações nas vendas. Perto do PE, essa sensibilidade costuma ser alta.`} />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {(Object.keys(nomes) as (keyof typeof nomes)[]).map((k) => (
          <Numero key={k} rotulo={`PE ${nomes[k]}`} valor={`${inteiro(pe.tipos[k].qtdArred)} un`} detalhe={`${brl(pe.tipos[k].valor)} · custo fixo considerado ${brl(pe.tipos[k].fixo)}`} tom={k === "economico" ? "destaque" : "padrao"} ajuda={k === "operacional" ? "Cálculo: fixos sem juros ÷ MC média. Mostra o equilíbrio da operação antes das despesas financeiras." : k === "economico" ? "Cálculo: todos os fixos ÷ MC média. É a visão mais completa para avaliar o resultado contábil do mês." : "Cálculo: fixos sem depreciação ÷ MC média. Aproxima a necessidade de vendas para cobrir saídas de caixa."} />
        ))}
      </div>
      <Cartao titulo="Receita × custo total (custo fixo econômico + variáveis)">
        <div className="h-64 sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={curva}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="volume" type="number" domain={[0, "dataMax"]} tickFormatter={(v: number) => inteiro(v)} tick={{ fontSize: 11 }} minTickGap={18} />
              <YAxis tickFormatter={(v: number) => mobile ? `R$ ${inteiro(v / 1000)} mil` : brl(v).replace(",00", "")} width={mobile ? 62 : 95} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => brl(v)} labelFormatter={(v: number) => `${inteiro(v)} un`} />
              <Legend />
              <Line dataKey="receita" name="Receita total" stroke="var(--chart-1)" strokeWidth={2} dot={false} isAnimationActive={false} />
              <Line dataKey="custo" name="Custo total" stroke="var(--chart-2)" strokeWidth={2} dot={false} isAnimationActive={false} />
              {Number.isFinite(peQ) && <ReferenceLine x={peQ} stroke="var(--foreground)" strokeDasharray="4 4" label={{ value: `PE ≈ ${inteiro(Math.ceil(peQ))} un`, position: "insideTopLeft", fontSize: 12 }} />}
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="no-print mt-4 flex justify-end"><VerAnalise analise={analisarGraficoPE(n, mc)} /></div>
      </Cartao>
      <Cartao titulo="PE por produto (quantidade mínima, arredondada para cima)">
        <p className="mb-3 text-xs text-muted-foreground sm:hidden">Deslize a tabela para o lado para ver os três pontos de equilíbrio.</p>
        <Tabela>
          <thead><tr>
            <Th ajuda="Produto considerado no mix de vendas.">Produto</Th>
            <Th className="text-right" ajuda="Cálculo: volume do produto ÷ volume total. O PE por produto mantém essa participação.">Mix</Th>
            <Th className="text-right" ajuda="Quantidade mensal informada. Compare com cada PE para ver a folga por produto.">Volume atual</Th>
            <Th className="text-right" ajuda="Quantidade do produto no equilíbrio sem juros, mantendo o mix atual.">PE operacional</Th>
            <Th className="text-right" ajuda="Quantidade do produto no equilíbrio com todos os fixos, mantendo o mix atual.">PE econômico</Th>
            <Th className="text-right" ajuda="Quantidade do produto no equilíbrio sem depreciação, mantendo o mix atual.">PE financeiro</Th>
          </tr></thead>
          <tbody>{mc.linhas.map((l, i) => (
            <tr key={l.id}><Td>{l.nome}</Td><Td num>{pct(l.mix)}</Td><Td num>{inteiro(l.volume)}</Td>
              <Td num>{inteiro(pe.tipos.operacional.porProduto[i]?.qtd ?? 0)}</Td><Td num className="font-semibold">{inteiro(pe.tipos.economico.porProduto[i]?.qtd ?? 0)}</Td><Td num>{inteiro(pe.tipos.financeiro.porProduto[i]?.qtd ?? 0)}</Td></tr>
          ))}</tbody>
        </Tabela>
      </Cartao>
    </div>
  );
}
