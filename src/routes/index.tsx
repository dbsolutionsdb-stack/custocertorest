import { createFileRoute } from "@tanstack/react-router";
import { Printer, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EstadoProvider, useEstado, type Aba } from "@/components/custo/estado";
import { AbaCapa } from "@/components/custo/capa";
import { AbaNegocio } from "@/components/custo/negocio";
import { AbaCardapio } from "@/components/custo/cardapio";
import { AbaPrecificacao } from "@/components/custo/precificacao";
import { AbaEquilibrio } from "@/components/custo/equilibrio";
import { AbaCenarios } from "@/components/custo/cenarios";
import { AbaMonteCarlo } from "@/components/custo/montecarlo";
import { AbaMemoria } from "@/components/custo/memoria";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CustoCerto – Simulador de Custos, Preço e Risco" },
      { name: "description", content: "Custeio variável, mark-up, ponto de equilíbrio, cenários e Monte Carlo para negócios de alimentação." },
      { property: "og:title", content: "CustoCerto – Simulador de Custos, Preço e Risco" },
      { property: "og:description", content: "Ferramenta de apoio à decisão baseada em custeio variável – PRO3304 UFRN." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <EstadoProvider><App /></EstadoProvider>,
});

const abas: [Aba, string][] = [["capa", "Capa e Guia"], ["negocio", "1. Negócio"], ["cardapio", "2. Cardápio"], ["preco", "3. Precificação"], ["pe", "4. Ponto de Equilíbrio"], ["cenarios", "5. Cenários"], ["mc", "6. Simulação Monte Carlo"], ["memoria", "7. Memória de Cálculo"]];

function App() {
  const { aba, irPara, restaurar, negocio } = useEstado();
  const titulo = abas.find((a) => a[0] === aba)?.[1] ?? "";
  return (
    <div className="min-h-screen bg-background">
      <header className="no-print sticky top-0 z-20 border-b bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 pt-3">
          <div className="font-display text-xl font-semibold text-primary">CustoCerto</div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => { if (confirm("Restaurar todos os dados do exemplo da pizzaria?")) restaurar(); }}><RotateCcw className="size-4" /> Restaurar exemplo da pizzaria</Button>
            <Button size="sm" onClick={() => window.print()}><Printer className="size-4" /> Imprimir / PDF</Button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4" aria-label="Abas">
          {abas.map(([id, r]) => (
            <button key={id} role="tab" aria-selected={aba === id} onClick={() => irPara(id)} className={cn("whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition", aba === id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground")}>{r}</button>
          ))}
        </nav>
      </header>
      <div className="so-print mb-4 border-b-2 border-primary pb-2">
        <div className="font-display text-2xl font-semibold text-primary">CustoCerto · {negocio.nome}</div>
        <div className="text-sm">{titulo} — Contabilidade de Custos I – PRO3304 – DEP/UFRN</div>
      </div>
      <main className="mx-auto max-w-7xl px-4 py-8 print:max-w-none print:p-0">
        {aba === "capa" && <AbaCapa />}
        {aba === "negocio" && <AbaNegocio />}
        {aba === "cardapio" && <AbaCardapio />}
        {aba === "preco" && <AbaPrecificacao />}
        {aba === "pe" && <AbaEquilibrio />}
        {aba === "cenarios" && <AbaCenarios />}
        {aba === "mc" && <AbaMonteCarlo />}
        {aba === "memoria" && <AbaMemoria />}
      </main>
    </div>
  );
}
