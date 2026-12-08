import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { analisarCenarios, cenarios } from "@/lib/calculos";
import { brl, inteiro, n2, pct } from "@/lib/formato";
import { useEstado } from "./estado";
import { Ajuda, Cartao, CampoNum, Leitura, Tabela, Td, Th, TituloAba } from "./ui";
import { VerAnalise } from "./explicacoes";

export function AbaCenarios() {
  const { negocio: n, produtos, pCen, setPCen } = useEstado();
  const c = cenarios(n, produtos, pCen);
  const [pess, reg, otim] = c.lista;
  const campos = [["custoPess", "Custo variável no pessimista"], ["custoOtim", "Custo variável no otimista"], ["volPess", "Volume no pessimista (opcional)"], ["volOtim", "Volume no otimista (opcional)"]] as const;
  const linhas: { r: string; f: (x: (typeof c.lista)[number]) => string; est?: { media: number; desvio: number }; fe?: (x: number) => string; ajuda: string }[] = [
    { r: "CV médio por unidade", f: (x) => brl(x.cvMedio), ajuda: "Custo variável total dividido pelo volume do cenário. Compare os cenários para ver o efeito da variação de insumos." },
    { r: `CV de ${produtos[0]?.nome ?? "1º produto"}`, f: (x) => brl(x.cvPrimeiro), ajuda: "Custo variável unitário do primeiro produto depois da variação do cenário." },
    { r: `MCu de ${produtos[0]?.nome ?? "1º produto"}`, f: (x) => brl(x.mcuPrimeiro), ajuda: "Preço menos CV e despesas variáveis do primeiro produto no cenário." },
    { r: "MC média ponderada", f: (x) => brl(x.mcMedia), ajuda: "Média da MC unitária ponderada pelo mix. Quanto maior, menor tende a ser o PE em unidades." },
    { r: "MC% média", f: (x) => pct(x.mcPercMedia), ajuda: "MC total dividida pelo faturamento do cenário. Para alimentação, abaixo de 40% é baixa e de 40% a 55% é adequada." },
    { r: "PE econômico (un)", f: (x) => inteiro(x.peQtd), est: c.estatisticas.peQtd, fe: n2, ajuda: "Quantidade mínima com todos os fixos. Compare cada cenário com o resultado da coluna Regular." },
    { r: "PE econômico (R$)", f: (x) => brl(x.peValor), est: c.estatisticas.peValor, fe: brl, ajuda: "Faturamento mínimo com todos os fixos. Deve ser comparado com o faturamento esperado no mesmo cenário." },
    { r: "Resultado do mês", f: (x) => brl(x.resultado), est: c.estatisticas.resultado, fe: brl, ajuda: "MC total menos todos os fixos no cenário. Resultado positivo indica lucro; negativo indica prejuízo." },
  ];
  const nome = n.nome || "o negócio";
  return (
    <div className="space-y-6">
      <TituloAba titulo="Cenários" sub="Análise de variação de parâmetros (aula 14, slide 35)." memoria="mem-cen" acao={<VerAnalise analise={analisarCenarios(n, produtos, pCen)} />} />
      <Cartao titulo="Variações (%)">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {campos.map(([k, r]) => <label key={k} className="text-sm"><span className="mb-1 block font-medium">{r}</span><CampoNum aria-label={r} sufixo="%" valor={pCen[k]} onChange={(v) => setPCen({ ...pCen, [k]: v })} /></label>)}
        </div>
      </Cartao>
      <Cartao>
        <p className="mb-3 text-xs text-muted-foreground sm:hidden">Deslize a tabela para o lado para comparar os cenários.</p>
        <Tabela>
          <thead><tr><Th ajuda="Indicador recalculado separadamente em cada cenário.">Indicador</Th>{c.lista.map((x) => <Th key={x.nome} className="text-right" ajuda={`Cenário ${x.nome.toLowerCase()} com custo variado em ${n2((x.custo - 1) * 100)}% e volume em ${n2((x.volume - 1) * 100)}%.`}>{x.nome}</Th>)}<Th className="bg-muted text-right" ajuda="Soma dos três cenários dividida por três. Serve como centro de comparação, não como previsão mais provável.">Média</Th><Th className="bg-muted text-right" ajuda="Desvio padrão amostral dos três cenários. Quanto maior, mais distantes estão os resultados entre si.">Desvio padrão (amostral)</Th></tr></thead>
          <tbody>{linhas.map((l) => (
            <tr key={l.r}><Td><span className="inline-flex items-center gap-1">{l.r}<Ajuda titulo={l.r}>{l.ajuda}</Ajuda></span></Td>{c.lista.map((x) => <Td key={x.nome} num>{l.f(x)}</Td>)}
              <Td num className="bg-muted/50">{l.est && l.fe ? l.fe(l.est.media) : ""}</Td><Td num className="bg-muted/50">{l.est && l.fe ? l.fe(l.est.desvio) : ""}</Td></tr>
          ))}</tbody>
        </Tabela>
      </Cartao>
      {pess && reg && otim && (
        <Leitura>No cenário pessimista, {nome} precisa vender <strong>{inteiro(pess.peQtd - reg.peQtd)} unidades a mais</strong> por mês ({inteiro(pess.peQtd)} contra {inteiro(reg.peQtd)}) para não ter prejuízo. No otimista, o mínimo cai para {inteiro(otim.peQtd)} unidades e o resultado do mês vai de {brl(pess.resultado)} a {brl(otim.resultado)}.</Leitura>
      )}
      <Cartao titulo="Ponto de equilíbrio econômico por cenário (un)">
        <div className="h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={c.lista}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="nome" tick={{ fontSize: 11 }} /><YAxis width={40} tick={{ fontSize: 11 }} tickFormatter={(v: number) => inteiro(v)} />
              <Tooltip formatter={(v: number) => `${inteiro(v)} un`} />
              <Bar dataKey="peQtd" name="PE (un)" fill="var(--chart-1)" radius={[4, 4, 0, 0]} isAnimationActive={false}><LabelList dataKey="peQtd" position="top" formatter={(v: number) => inteiro(v)} /></Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Cartao>
    </div>
  );
}
