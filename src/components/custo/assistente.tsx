import { ArrowLeft, ArrowRight, Calculator, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Negocio, Produto, TipoCusto } from "@/lib/calculos";
import { custosFixos } from "@/lib/calculos";
import { negocioExemplo, cardapioExemplo } from "@/lib/exemplo";
import { brl } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { useEstado, novoId } from "./estado";
import { Ajuda, Cartao, CampoNum, Tabela, Td, Th } from "./ui";

const exN = negocioExemplo(), exP = cardapioExemplo();
const ph = (v: number) => String(v).replace(".", ",");
const inputTxt = "h-10 w-full rounded-xl border border-input bg-card px-3 placeholder:text-muted-foreground/60";
const ajudaPercentuais = {
  impostos: "Percentual de tributos sobre cada venda. Ele reduz a margem de contribuição e entra no markup.",
  app: "Taxa média dos aplicativos sobre o preço. Serve para medir o peso desse canal e testar ganhos com vendas diretas.",
  cartao: "Taxa média das operadoras de cartão. Ela sai de cada venda e reduz a margem de contribuição.",
  lucro: "Percentual de lucro que você deseja embutir no preço sugerido. Não muda o resultado calculado com os preços atuais.",
};

export function TelaAssistente() {
  const { negocio: n, setNegocio, produtos, setProdutos, irPara, salvarHistorico } = useEstado();
  const [passo, setPasso] = useState(1);
  const set = (patch: Partial<Negocio>) => setNegocio({ ...n, ...patch });
  const setLinha = (id: string, patch: Partial<Negocio["custosFixos"][number]>) => set({ custosFixos: n.custosFixos.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
  const setP = (id: string, patch: Partial<Produto>) => setProdutos(produtos.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  return (
    <div className="mx-auto max-w-4xl space-y-6 py-4">
      <div>
        <div className="mb-2 grid grid-cols-2 gap-3 text-sm font-bold"><span className={cn(passo === 1 ? "text-primary" : "text-muted-foreground")}>1. Seu negócio</span><span className={cn("text-right", passo === 2 ? "text-primary" : "text-muted-foreground")}>2. Seus produtos</span></div>
        <div className="h-2 rounded-full bg-border"><div className="h-2 rounded-full bg-primary transition-all" style={{ width: passo === 1 ? "50%" : "100%" }} /></div>
      </div>
      {passo === 1 ? (
        <>
          <Cartao titulo="Seu negócio">
            <label className="block text-sm font-bold" htmlFor="nome">Nome do negócio</label>
            <input id="nome" className={cn(inputTxt, "mt-1 max-w-md")} placeholder={exN.nome} value={n.nome} onChange={(e) => set({ nome: e.target.value })} />
          </Cartao>
          <Cartao titulo={<span className="inline-flex items-center gap-1">Custos fixos mensais <Ajuda titulo="Custos fixos mensais">São os gastos que existem mesmo sem vender nada. Precisamos deles para saber quanto as vendas têm que cobrir no ponto de equilíbrio e para compor o markup. Ingredientes, embalagens e taxas por venda não entram aqui.</Ajuda></span>} acao={<span className="font-extrabold text-primary">{brl(custosFixos(n).total)}</span>}>
            <div className="space-y-2">
              {n.custosFixos.map((c, i) => (
                <div key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border p-3 sm:grid-cols-[minmax(0,1fr)_7rem_9rem_auto] sm:rounded-none sm:border-0 sm:p-0">
                  <input aria-label="Descrição" className={cn(inputTxt, "col-span-2 min-w-0 sm:col-span-1")} placeholder={exN.custosFixos[i]?.descricao ?? "Descrição"} value={c.descricao} onChange={(e) => setLinha(c.id, { descricao: e.target.value })} />
                  <CampoNum aria-label="Valor" placeholder={ph(exN.custosFixos[i]?.valor ?? 0)} valor={c.valor} onChange={(v) => setLinha(c.id, { valor: v })} />
                  <select aria-label="Tipo" className="order-4 col-span-2 h-10 min-w-0 rounded-xl border border-input bg-card px-2 text-sm sm:order-none sm:col-span-1" value={c.tipo} onChange={(e) => setLinha(c.id, { tipo: e.target.value as TipoCusto })}>
                    <option value="operacional">operacional</option><option value="financeira">financeira</option><option value="depreciacao">depreciação</option>
                  </select>
                  <Button size="icon" variant="ghost" aria-label="Remover custo" onClick={() => set({ custosFixos: n.custosFixos.filter((x) => x.id !== c.id) })}><Trash2 className="size-4" /></Button>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">Operacional entra no rateio. Depreciação entra no PE econômico, mas não no financeiro. Juros ficam fora do rateio e aparecem como despesa financeira.</p>
            <Button size="sm" variant="outline" className="mt-3" onClick={() => set({ custosFixos: [...n.custosFixos, { id: novoId(), descricao: "", valor: NaN, tipo: "operacional" }] })}><Plus className="size-4" /> Adicionar custo</Button>
          </Cartao>
          <Cartao titulo={<span className="inline-flex items-center gap-1">Percentuais sobre o preço de venda <Ajuda titulo="Percentuais sobre a venda">Esses valores saem proporcionalmente de cada venda. Eles reduzem a margem de contribuição e, junto com os custos fixos e o lucro desejado, formam o preço sugerido.</Ajuda></span>}>
            <div className="grid gap-4 sm:grid-cols-4">
              {([["impostos", "Impostos"], ["app", "Taxa do app"], ["cartao", "Cartão"], ["lucro", "Lucro desejado"]] as const).map(([k, r]) => (
                <label key={k} className="text-sm font-bold"><span className="flex items-center gap-1">{r}<Ajuda titulo={r}>{ajudaPercentuais[k]}</Ajuda></span><CampoNum aria-label={r} className="mt-1" sufixo="%" placeholder={ph(exN[k])} valor={n[k]} onChange={(v) => set({ [k]: v })} /></label>
              ))}
            </div>
          </Cartao>
          <div className="flex justify-end"><Button size="lg" className="w-full sm:w-auto" onClick={() => { setPasso(2); window.scrollTo({ top: 0 }); }}>Próximo: produtos <ArrowRight className="size-4" /></Button></div>
        </>
      ) : (
        <>
          <Cartao titulo={<span className="inline-flex items-center gap-1">Seus produtos <Ajuda titulo="Seus produtos">Cadastre o que você vende e o volume de um mês típico. O sistema calcula a margem de cada item, o mix, os preços sugeridos e o ponto de equilíbrio do conjunto.</Ajuda></span>}>
            <p className="mb-3 text-xs text-muted-foreground sm:hidden">Deslize a tabela para o lado para preencher todos os campos.</p>
            <Tabela>
              <thead><tr>
                <Th ajuda="Nome usado para identificar o produto nas tabelas, análises e ações.">Produto</Th>
                <Th className="text-right" ajuda="Valor que o cliente paga por unidade. É a base do faturamento, das taxas sobre a venda e da margem.">Preço de venda (R$)</Th>
                <Th className="text-right" ajuda="Soma dos gastos que existem a cada unidade vendida, como ingredientes e embalagem. Não rateie aluguel nem salários aqui.">Custo variável por unidade (R$)</Th>
                <Th className="text-right" ajuda="Quantidade vendida em um mês típico. Define a MC total, o mix e a quantidade necessária no ponto de equilíbrio.">Vendas por mês</Th><Th />
              </tr></thead>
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
          <div className="grid grid-cols-2 gap-3">
            <Button size="lg" variant="outline" className="w-full px-3" onClick={() => setPasso(1)}><ArrowLeft className="size-4" /> Voltar</Button>
            <Button size="lg" className="w-full px-3" onClick={() => { salvarHistorico(); irPara("painel"); }}><Calculator className="size-4" /> Calcular</Button>
          </div>
        </>
      )}
    </div>
  );
}
