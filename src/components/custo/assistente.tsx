import { ArrowLeft, ArrowRight, Calculator, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Negocio, Produto, TipoCusto } from "@/lib/calculos";
import { custosFixos } from "@/lib/calculos";
import { negocioExemplo, cardapioExemplo } from "@/lib/exemplo";
import { brl } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { useEstado, novoId } from "./estado";
import { Cartao, CampoNum, Tabela, Td, Th } from "./ui";

const exN = negocioExemplo(), exP = cardapioExemplo();
const ph = (v: number) => String(v).replace(".", ",");
const inputTxt = "h-10 w-full rounded-xl border border-input bg-card px-3 placeholder:text-muted-foreground/60";

export function TelaAssistente() {
  const { negocio: n, setNegocio, produtos, setProdutos, irPara } = useEstado();
  const [passo, setPasso] = useState(1);
  const set = (patch: Partial<Negocio>) => setNegocio({ ...n, ...patch });
  const setLinha = (id: string, patch: Partial<Negocio["custosFixos"][number]>) => set({ custosFixos: n.custosFixos.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
  const setP = (id: string, patch: Partial<Produto>) => setProdutos(produtos.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  return (
    <div className="mx-auto max-w-4xl space-y-6 py-4">
      <div>
        <div className="mb-2 flex justify-between text-sm font-bold"><span className={cn(passo === 1 ? "text-primary" : "text-muted-foreground")}>1. Seu negócio</span><span className={cn(passo === 2 ? "text-primary" : "text-muted-foreground")}>2. Seus produtos</span></div>
        <div className="h-2 rounded-full bg-border"><div className="h-2 rounded-full bg-primary transition-all" style={{ width: passo === 1 ? "50%" : "100%" }} /></div>
      </div>
      {passo === 1 ? (
        <>
          <Cartao titulo="Seu negócio">
            <label className="block text-sm font-bold" htmlFor="nome">Nome do negócio</label>
            <input id="nome" className={cn(inputTxt, "mt-1 max-w-md")} placeholder={exN.nome} value={n.nome} onChange={(e) => set({ nome: e.target.value })} />
          </Cartao>
          <Cartao titulo="Custos fixos mensais" acao={<span className="font-extrabold text-primary">{brl(custosFixos(n).total)}</span>}>
            <div className="space-y-2">
              {n.custosFixos.map((c, i) => (
                <div key={c.id} className="grid grid-cols-[minmax(0,1fr)_8rem_10rem_auto] items-center gap-2">
                  <input aria-label="Descrição" className={inputTxt} placeholder={exN.custosFixos[i]?.descricao ?? "Descrição"} value={c.descricao} onChange={(e) => setLinha(c.id, { descricao: e.target.value })} />
                  <CampoNum aria-label="Valor" placeholder={ph(exN.custosFixos[i]?.valor ?? 0)} valor={c.valor} onChange={(v) => setLinha(c.id, { valor: v })} />
                  <select aria-label="Tipo" className="h-10 rounded-xl border border-input bg-card px-2 text-sm" value={c.tipo} onChange={(e) => setLinha(c.id, { tipo: e.target.value as TipoCusto })}>
                    <option value="operacional">operacional</option><option value="financeira">financeira</option><option value="depreciacao">depreciação</option>
                  </select>
                  <Button size="icon" variant="ghost" aria-label="Remover custo" onClick={() => set({ custosFixos: n.custosFixos.filter((x) => x.id !== c.id) })}><Trash2 className="size-4" /></Button>
                </div>
              ))}
            </div>
            <Button size="sm" variant="outline" className="mt-3" onClick={() => set({ custosFixos: [...n.custosFixos, { id: novoId(), descricao: "", valor: NaN, tipo: "operacional" }] })}><Plus className="size-4" /> Adicionar custo</Button>
          </Cartao>
          <Cartao titulo="Percentuais sobre o preço de venda">
            <div className="grid gap-4 sm:grid-cols-4">
              {([["impostos", "Impostos"], ["app", "Taxa do app"], ["cartao", "Cartão"], ["lucro", "Lucro desejado"]] as const).map(([k, r]) => (
                <label key={k} className="text-sm font-bold">{r}<CampoNum aria-label={r} className="mt-1" sufixo="%" placeholder={ph(exN[k])} valor={n[k]} onChange={(v) => set({ [k]: v })} /></label>
              ))}
            </div>
          </Cartao>
          <div className="flex justify-end"><Button size="lg" onClick={() => { setPasso(2); window.scrollTo({ top: 0 }); }}>Próximo: produtos <ArrowRight className="size-4" /></Button></div>
        </>
      ) : (
        <>
          <Cartao titulo="Seus produtos">
            <Tabela>
              <thead><tr><Th>Produto</Th><Th className="text-right">Preço de venda (R$)</Th><Th className="text-right">Custo variável por unidade (R$)</Th><Th className="text-right">Vendas por mês</Th><Th /></tr></thead>
              <tbody>{produtos.map((p, i) => (
                <tr key={p.id}>
                  <Td><input aria-label="Produto" className={cn(inputTxt, "min-w-48")} placeholder={exP[i]?.nome ?? "Produto"} value={p.nome} onChange={(e) => setP(p.id, { nome: e.target.value })} /></Td>
                  <Td><CampoNum aria-label="Preço de venda" placeholder={ph(exP[i]?.preco ?? 0)} valor={p.preco} onChange={(v) => setP(p.id, { preco: v })} /></Td>
                  <Td><CampoNum aria-label="Custo variável por unidade" placeholder={ph(exP[i]?.custo ?? 0)} valor={p.custo} onChange={(v) => setP(p.id, { custo: v })} /></Td>
                  <Td><CampoNum aria-label="Vendas por mês" placeholder={ph(exP[i]?.volume ?? 0)} valor={p.volume} onChange={(v) => setP(p.id, { volume: v })} /></Td>
                  <Td><Button size="icon" variant="ghost" aria-label="Remover produto" onClick={() => setProdutos(produtos.filter((x) => x.id !== p.id))}><Trash2 className="size-4" /></Button></Td>
                </tr>
              ))}</tbody>
            </Tabela>
            <Button size="sm" variant="outline" className="mt-3" onClick={() => setProdutos([...produtos, { id: novoId(), nome: "", preco: NaN, custo: NaN, volume: NaN }])}><Plus className="size-4" /> Adicionar produto</Button>
          </Cartao>
          <div className="flex justify-between">
            <Button size="lg" variant="outline" onClick={() => setPasso(1)}><ArrowLeft className="size-4" /> Voltar</Button>
            <Button size="lg" onClick={() => irPara("painel")}><Calculator className="size-4" /> Calcular</Button>
          </div>
        </>
      )}
    </div>
  );
}
