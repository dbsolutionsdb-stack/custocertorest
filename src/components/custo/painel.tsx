import { AlertTriangle, ChevronDown, Pencil } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { absorcao, markup, pontoEquilibrio } from "@/lib/calculos";
import { brl, pct } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { useEstado } from "./estado";
import { Cartao, Numero, Tabela, Td, Th, TituloAba } from "./ui";
import { AbaEquilibrio } from "./equilibrio";
import { AbaCenarios } from "./cenarios";
import { AbaMonteCarlo } from "./montecarlo";

const rotulo = { abaixo: "Abaixo do sugerido", adequado: "Adequado", acima: "Acima do sugerido" };
const cor = { abaixo: "bg-destructive/10 text-destructive", adequado: "bg-positivo/10 text-positivo", acima: "bg-informativo/10 text-informativo" };
const secoes = [["sec-resumo", "Resumo"], ["sec-preco", "Preço e margem"], ["sec-pe", "Ponto de equilíbrio"], ["sec-risco", "Risco"]] as const;

export function TelaPainel() {
  const { negocio: n, mc, irPara } = useEstado();
  const pe = pontoEquilibrio(n, mc);
  const mk = markup(n, mc);
  const ab = absorcao(n, mc);
  const [risco, setRisco] = useState<"cen" | "mc">("cen");
  const [absAberto, setAbsAberto] = useState(false);
  const Linha = ({ r, v, forte }: { r: string; v: number; forte?: boolean }) => <tr className={cn(forte && "font-extrabold")}><Td>{r}</Td><Td num className={cn(forte && v < 0 && "text-destructive")}>{brl(v)}</Td></tr>;
  return (
    <div className="space-y-12">
      <div className="no-print sticky top-16 z-10 -mx-2 flex flex-wrap items-center gap-2 bg-background/90 px-2 py-2 backdrop-blur">
        {secoes.map(([id, r]) => <button key={id} onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })} className="rounded-full bg-card px-4 py-1.5 text-sm font-bold shadow-suave hover:text-primary">{r}</button>)}
        <Button size="sm" variant="ghost" className="ml-auto" onClick={() => irPara("assistente")}><Pencil className="size-4" /> Editar dados</Button>
      </div>

      <section id="sec-resumo" className="scroll-mt-32">
        <h1 className="mb-1 text-3xl font-extrabold">{n.nome || "Seu negócio"}</h1>
        <p className="mb-5 text-muted-foreground">Resumo do mês com os dados atuais.</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Numero rotulo="Faturamento" valor={brl(mc.receita)} />
          <Numero rotulo="Margem de contribuição total" valor={brl(mc.mcTotal)} detalhe={`MC% média ${pct(mc.mcPercMedia)}`} />
          <Numero rotulo="Resultado do mês" valor={brl(pe.resultado)} tom={pe.resultado >= 0 ? "bom" : "ruim"} />
          <Numero rotulo="PE econômico" valor={brl(pe.tipos.economico.valor)} tom="destaque" />
          <Numero rotulo="Margem de segurança" valor={pct(pe.margemSeguranca)} tom={pe.margemSeguranca >= 0 ? "bom" : "ruim"} />
        </div>
      </section>

      <section id="sec-preco" className="scroll-mt-32 space-y-4">
        <TituloAba titulo="Preço e margem" sub={mk.possivel ? `Markup multiplicador ${mk.multiplicador.toFixed(2).replace(".", ",")} sobre o custo variável.` : "Markup sobre o custo variável."} memoria="mem-markup" />
        <Cartao>
          {!mk.possivel && <div className="mb-4 flex items-center gap-3 rounded-xl bg-destructive/10 p-4 text-destructive"><AlertTriangle className="size-5" />Markup impossível: a soma das taxas ({pct(mk.soma)}) é maior ou igual a 100%.</div>}
          <Tabela>
            <thead><tr><Th>Produto</Th><Th className="text-right">Preço atual</Th><Th className="text-right">Custo variável</Th><Th className="text-right">MC unitária</Th><Th className="text-right">MC%</Th><Th className="text-right">Preço sugerido</Th><Th>Status</Th></tr></thead>
            <tbody>{mc.linhas.map((l, i) => { const m = mk.linhas[i]; return (
              <tr key={l.id}><Td className="font-bold">{l.nome}</Td><Td num>{brl(l.preco)}</Td><Td num>{brl(l.cv)}</Td><Td num className="font-bold">{brl(l.mcu)}</Td><Td num>{pct(l.mcp)}</Td><Td num>{mk.possivel ? brl(m?.sugerido ?? NaN) : "n/d"}</Td>
                <Td>{mk.possivel && m && <span className={cn("rounded-full px-3 py-1 text-xs font-bold", cor[m.status])}>{rotulo[m.status]}</span>}</Td></tr>); })}</tbody>
          </Tabela>
        </Cartao>
        <div className="rounded-2xl bg-card shadow-suave">
          <button className="flex w-full items-center justify-between px-6 py-5 text-left" onClick={() => setAbsAberto(!absAberto)} aria-expanded={absAberto}>
            <span className="text-lg font-extrabold">Variável × Absorção</span><ChevronDown className={cn("size-5 transition", absAberto && "rotate-180")} />
          </button>
          {absAberto && (
            <div className="px-6 pb-6">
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

      <section id="sec-pe" className="scroll-mt-32"><AbaEquilibrio /></section>

      <section id="sec-risco" className="scroll-mt-32">
        <h2 className="mb-3 text-2xl font-extrabold">Risco</h2>
        <div className="no-print mb-5 inline-flex rounded-full bg-card p-1 shadow-suave" role="tablist">
          {([["cen", "Cenários"], ["mc", "Monte Carlo"]] as const).map(([k, r]) => <button key={k} role="tab" aria-selected={risco === k} onClick={() => setRisco(k)} className={cn("rounded-full px-5 py-2 text-sm font-bold", risco === k ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>{r}</button>)}
        </div>
        {risco === "cen" ? <AbaCenarios /> : <AbaMonteCarlo />}
      </section>
    </div>
  );
}
