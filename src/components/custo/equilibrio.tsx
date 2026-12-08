import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { curvaCVL, pontoEquilibrio } from "@/lib/calculos";
import { brl, inteiro, n2, pct } from "@/lib/formato";
import { useEstado } from "./estado";
import { Cartao, Numero, Tabela, Td, Th, TituloAba } from "./ui";

const nomes = { operacional: "Operacional", economico: "Econômico", financeiro: "Financeiro" } as const;
export function AbaEquilibrio() {
  const { negocio: n, mc } = useEstado();
  const pe = pontoEquilibrio(n, mc);
  const curva = curvaCVL(n, mc);
  const peQ = pe.tipos.economico.qtd;
  return (
    <div className="space-y-6">
      <TituloAba titulo="4. Ponto de Equilíbrio" sub="Margem de contribuição média ponderada pelo mix (vários produtos)." memoria="mem-pe" />
      <div className="grid gap-4 md:grid-cols-4">
        <Numero rotulo="MC média ponderada" valor={brl(mc.mcMedia)} detalhe="por unidade" />
        <Numero rotulo="MC% média" valor={pct(mc.mcPercMedia)} />
        <Numero rotulo="Margem de segurança" valor={pct(pe.margemSeguranca)} tom={pe.margemSeguranca >= 0 ? "bom" : "ruim"} />
        <Numero rotulo="Alavancagem operacional (GAO)" valor={n2(pe.gao)} detalhe={`Resultado do mês: ${brl(pe.resultado)}`} />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {(Object.keys(nomes) as (keyof typeof nomes)[]).map((k) => (
          <Numero key={k} rotulo={`PE ${nomes[k]}`} valor={`${inteiro(pe.tipos[k].qtdArred)} un`} detalhe={`${brl(pe.tipos[k].valor)} · custo fixo considerado ${brl(pe.tipos[k].fixo)}`} tom={k === "economico" ? "destaque" : "padrao"} />
        ))}
      </div>
      <Cartao titulo="Receita × custo total (custo fixo econômico + variáveis)">
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={curva}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="volume" type="number" domain={[0, "dataMax"]} tickFormatter={(v: number) => inteiro(v)} tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(v: number) => brl(v).replace(",00", "")} width={95} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => brl(v)} labelFormatter={(v: number) => `${inteiro(v)} un`} />
              <Legend />
              <Line dataKey="receita" name="Receita total" stroke="var(--chart-1)" strokeWidth={2} dot={false} isAnimationActive={false} />
              <Line dataKey="custo" name="Custo total" stroke="var(--chart-2)" strokeWidth={2} dot={false} isAnimationActive={false} />
              {Number.isFinite(peQ) && <ReferenceLine x={peQ} stroke="var(--foreground)" strokeDasharray="4 4" label={{ value: `PE ≈ ${inteiro(Math.ceil(peQ))} un`, position: "insideTopLeft", fontSize: 12 }} />}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Cartao>
      <Cartao titulo="PE por produto (quantidade mínima, arredondada para cima)">
        <Tabela>
          <thead><tr><Th>Produto</Th><Th className="text-right">Mix</Th><Th className="text-right">Volume atual</Th><Th className="text-right">PE operacional</Th><Th className="text-right">PE econômico</Th><Th className="text-right">PE financeiro</Th></tr></thead>
          <tbody>{mc.linhas.map((l, i) => (
            <tr key={l.id}><Td>{l.nome}</Td><Td num>{pct(l.mix)}</Td><Td num>{inteiro(l.volume)}</Td>
              <Td num>{inteiro(pe.tipos.operacional.porProduto[i]?.qtd ?? 0)}</Td><Td num className="font-semibold">{inteiro(pe.tipos.economico.porProduto[i]?.qtd ?? 0)}</Td><Td num>{inteiro(pe.tipos.financeiro.porProduto[i]?.qtd ?? 0)}</Td></tr>
          ))}</tbody>
        </Tabela>
      </Cartao>
    </div>
  );
}
