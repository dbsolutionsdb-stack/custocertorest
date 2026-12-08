import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cenarios } from "@/lib/calculos";
import { brl, inteiro, n2, pct } from "@/lib/formato";
import { useEstado } from "./estado";
import { Cartao, CampoNum, Leitura, Tabela, Td, Th, TituloAba } from "./ui";

export function AbaCenarios() {
  const { negocio: n, produtos, pCen, setPCen } = useEstado();
  const c = cenarios(n, produtos, pCen);
  const [pess, reg, otim] = c.lista;
  const campos = [["custoPess", "Insumos e embalagem – pessimista"], ["custoOtim", "Insumos e embalagem – otimista"], ["volPess", "Volume – pessimista (opcional)"], ["volOtim", "Volume – otimista (opcional)"]] as const;
  const linhas: { r: string; f: (x: (typeof c.lista)[number]) => string; est?: { media: number; desvio: number }; fe?: (x: number) => string }[] = [
    { r: "CV médio por unidade", f: (x) => brl(x.cvMedio) },
    { r: `CV – ${produtos[0]?.nome ?? "1º produto"}`, f: (x) => brl(x.cvPrimeiro) },
    { r: `MCu – ${produtos[0]?.nome ?? "1º produto"}`, f: (x) => brl(x.mcuPrimeiro) },
    { r: "MC média ponderada", f: (x) => brl(x.mcMedia) },
    { r: "MC% média", f: (x) => pct(x.mcPercMedia) },
    { r: "PE econômico (un)", f: (x) => inteiro(x.peQtd), est: c.estatisticas.peQtd, fe: n2 },
    { r: "PE econômico (R$)", f: (x) => brl(x.peValor), est: c.estatisticas.peValor, fe: brl },
    { r: "Resultado do mês", f: (x) => brl(x.resultado), est: c.estatisticas.resultado, fe: brl },
  ];
  const nome = n.nome || "o negócio";
  return (
    <div className="space-y-6">
      <TituloAba titulo="5. Cenários" sub="Análise de variação de parâmetros (aula 14, slide 35)." memoria="mem-cen" />
      <Cartao titulo="Variações (%)">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {campos.map(([k, r]) => <label key={k} className="text-sm"><span className="mb-1 block font-medium">{r}</span><CampoNum aria-label={r} sufixo="%" valor={pCen[k]} onChange={(v) => setPCen({ ...pCen, [k]: v })} /></label>)}
        </div>
      </Cartao>
      <Cartao>
        <Tabela>
          <thead><tr><Th>Indicador</Th>{c.lista.map((x) => <Th key={x.nome} className="text-right">{x.nome}</Th>)}<Th className="bg-muted text-right">Média</Th><Th className="bg-muted text-right">Desvio padrão (amostral)</Th></tr></thead>
          <tbody>{linhas.map((l) => (
            <tr key={l.r}><Td>{l.r}</Td>{c.lista.map((x) => <Td key={x.nome} num>{l.f(x)}</Td>)}
              <Td num className="bg-muted/50">{l.est && l.fe ? l.fe(l.est.media) : ""}</Td><Td num className="bg-muted/50">{l.est && l.fe ? l.fe(l.est.desvio) : ""}</Td></tr>
          ))}</tbody>
        </Tabela>
      </Cartao>
      {pess && reg && otim && (
        <Leitura>No cenário pessimista, {nome} precisa vender <strong>{inteiro(pess.peQtd - reg.peQtd)} unidades a mais</strong> por mês ({inteiro(pess.peQtd)} contra {inteiro(reg.peQtd)}) para não ter prejuízo. No otimista, o mínimo cai para {inteiro(otim.peQtd)} unidades e o resultado do mês vai de {brl(pess.resultado)} a {brl(otim.resultado)}.</Leitura>
      )}
      <Cartao titulo="Ponto de equilíbrio econômico por cenário (un)">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={c.lista}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="nome" /><YAxis tickFormatter={(v: number) => inteiro(v)} />
              <Tooltip formatter={(v: number) => `${inteiro(v)} un`} />
              <Bar dataKey="peQtd" name="PE (un)" fill="var(--chart-1)" radius={[4, 4, 0, 0]} isAnimationActive={false}><LabelList dataKey="peQtd" position="top" formatter={(v: number) => inteiro(v)} /></Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Cartao>
    </div>
  );
}
