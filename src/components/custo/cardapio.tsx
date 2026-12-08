import { Plus, Trash2 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import type { Produto } from "@/lib/calculos";
import { brl, inteiro, pct } from "@/lib/formato";
import { useEstado, novoId } from "./estado";
import { Cartao, CampoNum, Leitura, Numero, Tabela, Td, Th, TituloAba } from "./ui";

export function AbaCardapio() {
  const { produtos, setProdutos, mc } = useEstado();
  const setP = (id: string, patch: Partial<Produto>) => setProdutos(produtos.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const maiorU = [...mc.linhas].sort((a, b) => b.mcu - a.mcu)[0];
  const maiorT = [...mc.linhas].sort((a, b) => b.mct - a.mct)[0];
  return (
    <div className="space-y-6">
      <TituloAba titulo="2. Cardápio" sub="Produtos, custos variáveis e margem de contribuição." memoria="mem-mc" />
      <Cartao titulo="Produtos" acao={<Button size="sm" variant="outline" className="no-print" onClick={() => setProdutos([...produtos, { id: novoId(), nome: "Novo produto", preco: 0, insumos: 0, embalagem: 0, volume: 0 }])}><Plus className="size-4" /> Adicionar</Button>}>
        <Tabela>
          <thead><tr>
            <Th>Produto</Th><Th className="text-right">Preço (R$)</Th><Th className="text-right">Insumos (R$)</Th><Th className="text-right">Embalagem (R$)</Th><Th className="text-right">Volume/mês</Th>
            <Th className="bg-muted text-right">CV</Th><Th className="bg-muted text-right">DV</Th><Th className="bg-muted text-right">MCu</Th><Th className="bg-muted text-right">MC%</Th><Th className="bg-muted text-right">MC total</Th><Th className="bg-muted text-right">Mix</Th><Th className="no-print" />
          </tr></thead>
          <tbody>
            {produtos.map((p, i) => { const l = mc.linhas[i]; return (
              <tr key={p.id}>
                <Td><input aria-label="Produto" className="h-9 w-full min-w-44 rounded-md border border-input bg-background px-2" value={p.nome} onChange={(e) => setP(p.id, { nome: e.target.value })} /></Td>
                <Td><CampoNum aria-label="Preço" className="w-24" valor={p.preco} onChange={(v) => setP(p.id, { preco: v })} /></Td>
                <Td><CampoNum aria-label="Insumos" className="w-24" valor={p.insumos} onChange={(v) => setP(p.id, { insumos: v })} /></Td>
                <Td><CampoNum aria-label="Embalagem" className="w-24" valor={p.embalagem} onChange={(v) => setP(p.id, { embalagem: v })} /></Td>
                <Td><CampoNum aria-label="Volume" className="w-24" valor={p.volume} onChange={(v) => setP(p.id, { volume: v })} /></Td>
                <Td num className="bg-muted/50">{brl(l?.cv ?? 0)}</Td><Td num className="bg-muted/50">{brl(l?.dv ?? 0)}</Td>
                <Td num className="bg-muted/50 font-semibold">{brl(l?.mcu ?? 0)}</Td><Td num className="bg-muted/50">{pct(l?.mcp ?? 0)}</Td>
                <Td num className="bg-muted/50">{brl(l?.mct ?? 0)}</Td><Td num className="bg-muted/50">{pct(l?.mix ?? 0)}</Td>
                <Td className="no-print"><Button size="icon" variant="ghost" aria-label="Remover produto" onClick={() => setProdutos(produtos.filter((x) => x.id !== p.id))}><Trash2 className="size-4" /></Button></Td>
              </tr>); })}
            <tr className="font-semibold"><Td>Total</Td><Td /><Td /><Td /><Td num>{inteiro(mc.volumeTotal)}</Td><Td /><Td /><Td /><Td num>{pct(mc.mcPercMedia)}</Td><Td num>{brl(mc.mcTotal)}</Td><Td num>100,00%</Td><Td className="no-print" /></tr>
          </tbody>
        </Tabela>
      </Cartao>
      <div className="grid gap-4 md:grid-cols-2">
        <Numero rotulo="Maior MC unitária" valor={maiorU ? `${maiorU.nome} · ${brl(maiorU.mcu)}` : "—"} tom="destaque" />
        <Numero rotulo="Maior MC total" valor={maiorT ? `${maiorT.nome} · ${brl(maiorT.mct)}` : "—"} tom="destaque" />
      </div>
      {maiorU && maiorT && maiorU.id !== maiorT.id && <Leitura>O produto mais rentável por unidade (<strong>{maiorU.nome}</strong>) não é o que mais contribui no total (<strong>{maiorT.nome}</strong>): o volume vendido pesa tanto quanto a margem unitária.</Leitura>}
      <Cartao titulo="Margem de contribuição total por produto">
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={mc.linhas.map((l) => ({ nome: l.nome, mct: Math.round(l.mct * 100) / 100 }))}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="nome" tick={{ fontSize: 11 }} interval={0} />
              <YAxis tickFormatter={(v: number) => brl(v).replace(",00", "")} width={90} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => brl(v)} />
              <Bar dataKey="mct" name="MC total" fill="var(--chart-1)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Cartao>
    </div>
  );
}
