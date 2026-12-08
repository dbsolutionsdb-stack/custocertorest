import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { custosFixos, percentualVariavel, type TipoCusto, type Negocio } from "@/lib/calculos";
import { brl, pct } from "@/lib/formato";
import { useEstado, novoId } from "./estado";
import { Cartao, CampoNum, Numero, Tabela, Td, Th, TituloAba } from "./ui";

export function AbaNegocio() {
  const { negocio: n, setNegocio, mc } = useEstado();
  const cf = custosFixos(n);
  const set = (patch: Partial<Negocio>) => setNegocio({ ...n, ...patch });
  const setLinha = (id: string, patch: Partial<Negocio["custosFixos"][number]>) => set({ custosFixos: n.custosFixos.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
  return (
    <div className="space-y-6">
      <TituloAba titulo="1. Negócio" sub="Custos fixos mensais e percentuais variáveis sobre a venda." />
      <div className="grid gap-4 md:grid-cols-3">
        <Numero rotulo="Total de custos fixos" valor={brl(cf.total)} tom="destaque" />
        <Numero rotulo="Soma dos percentuais variáveis" valor={pct(percentualVariavel(n))} />
        <Numero rotulo="Faturamento atual estimado" valor={brl(mc.receita)} detalhe="Σ preço × volume do cardápio" />
      </div>
      <Cartao>
        <label className="text-sm font-medium" htmlFor="nome">Nome do negócio</label>
        <input id="nome" className="mt-1 h-10 w-full max-w-md rounded-md border border-input bg-background px-3" value={n.nome} onChange={(e) => set({ nome: e.target.value })} />
      </Cartao>
      <Cartao titulo="Custos e despesas fixas mensais" acao={<Button size="sm" variant="outline" className="no-print" onClick={() => set({ custosFixos: [...n.custosFixos, { id: novoId(), descricao: "Novo custo", valor: 0, tipo: "operacional" }] })}><Plus className="size-4" /> Adicionar</Button>}>
        <Tabela>
          <thead><tr><Th>Descrição</Th><Th className="w-40 text-right">Valor (R$)</Th><Th className="w-44">Tipo</Th><Th className="no-print w-10" /></tr></thead>
          <tbody>
            {n.custosFixos.map((c) => (
              <tr key={c.id}>
                <Td><input aria-label="Descrição" className="h-9 w-full rounded-md border border-input bg-background px-2" value={c.descricao} onChange={(e) => setLinha(c.id, { descricao: e.target.value })} /></Td>
                <Td><CampoNum aria-label="Valor" valor={c.valor} onChange={(v) => setLinha(c.id, { valor: v })} /></Td>
                <Td>
                  <select aria-label="Tipo" className="h-9 w-full rounded-md border border-input bg-background px-2" value={c.tipo} onChange={(e) => setLinha(c.id, { tipo: e.target.value as TipoCusto })}>
                    <option value="operacional">operacional</option><option value="financeira">financeira</option><option value="depreciacao">depreciação</option>
                  </select>
                </Td>
                <Td className="no-print"><Button size="icon" variant="ghost" aria-label="Remover" onClick={() => set({ custosFixos: n.custosFixos.filter((x) => x.id !== c.id) })}><Trash2 className="size-4" /></Button></Td>
              </tr>
            ))}
            <tr className="font-semibold"><Td>Total</Td><Td num>{brl(cf.total)}</Td><Td className="text-xs font-normal text-muted-foreground">financeira {brl(cf.financeira)} · depreciação {brl(cf.depreciacao)}</Td><Td className="no-print" /></tr>
          </tbody>
        </Tabela>
      </Cartao>
      <div className="grid gap-6 md:grid-cols-2">
        <Cartao titulo="Percentuais variáveis sobre o preço de venda">
          <div className="space-y-3">
            {([["impostos", "Impostos (Simples Nacional)"], ["app", "Taxa média do aplicativo de delivery"], ["cartao", "Taxa de cartão"]] as const).map(([k, r]) => (
              <div key={k} className="flex items-center justify-between gap-3"><span>{r}</span><CampoNum aria-label={r} className="w-28" sufixo="%" valor={n[k]} onChange={(v) => set({ [k]: v })} /></div>
            ))}
          </div>
        </Cartao>
        <Cartao titulo="Lucro desejado sobre o preço">
          <div className="flex items-center justify-between gap-3"><span>Lucro desejado</span><CampoNum aria-label="Lucro desejado" className="w-28" sufixo="%" valor={n.lucro} onChange={(v) => set({ lucro: v })} /></div>
          <p className="mt-3 text-sm text-muted-foreground">Usado apenas no cálculo do mark-up (aba 3).</p>
        </Cartao>
      </div>
    </div>
  );
}
