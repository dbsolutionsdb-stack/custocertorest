import { createFileRoute } from "@tanstack/react-router";
import { Calculator, FileText, Home, ListChecks, Printer, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EstadoProvider, useEstado, type Aba } from "@/components/custo/estado";
import { TelaInicio } from "@/components/custo/inicio";
import { TelaAssistente } from "@/components/custo/assistente";
import { TelaPainel } from "@/components/custo/painel";
import { AbaMemoria } from "@/components/custo/memoria";
import { Guia } from "@/components/custo/guia";
import { Logo } from "@/components/custo/logo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CustoCerto: Simulador de Custos, Preço e Risco" },
      { name: "description", content: "Custeio variável, markup, ponto de equilíbrio, cenários e Monte Carlo para negócios de alimentação." },
      { property: "og:title", content: "CustoCerto: Simulador de Custos, Preço e Risco" },
      { property: "og:description", content: "Ferramenta de apoio à decisão baseada em custeio variável, PRO3304 UFRN." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <EstadoProvider><App /></EstadoProvider>,
});

const telas: [Aba, string, LucideIcon, string?][] = [["inicio", "Início", Home], ["painel", "Painel", Calculator], ["painel", "Plano de ação", ListChecks, "sec-plano"], ["memoria", "Memória de cálculo", FileText]];

function imprimir(irPara: (a: Aba) => void, aba: Aba) {
  if (aba !== "memoria") irPara("memoria");
  setTimeout(() => {
    document.querySelectorAll<HTMLDetailsElement>("details.memoria-secao").forEach((d) => { d.open = true; });
    window.print();
  }, 200);
}

function App() {
  const { aba, irPara, negocio } = useEstado();
  return (
    <div className="min-h-screen bg-background">
      <aside className="no-print fixed inset-y-0 left-0 z-30 flex w-56 flex-col border-r bg-card px-3 py-5">
        <div className="px-3"><Logo /></div>
        <nav className="mt-8 space-y-1" aria-label="Telas">
          {telas.map(([id, r, I, ancora]) => (
            <button key={r} onClick={() => irPara(id, ancora)} aria-current={aba === id && !ancora || (id === "painel" && aba === "assistente" && !ancora) ? "page" : undefined}
              className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition", aba === id && !ancora || (id === "painel" && aba === "assistente" && !ancora) ? "bg-primary-suave text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
              <I className="size-5" />{r}
            </button>
          ))}
        </nav>
        <div className="mt-auto px-3 text-xs text-muted-foreground">PRO3304 · DEP/UFRN</div>
      </aside>
      <div className="pl-56 print:pl-0">
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-end gap-2 border-b bg-card/90 px-8 backdrop-blur">
          <Button variant="outline" onClick={() => imprimir(irPara, aba)}><Printer className="size-4" /> Imprimir memória / PDF</Button>
          <Guia />
        </header>
        <div className="so-print mb-4 border-b-2 border-primary pb-2">
          <div className="text-2xl font-extrabold text-primary">custocerto · {negocio.nome}</div>
          <div className="text-sm">Memória de cálculo · Contabilidade de Custos I, PRO3304, DEP/UFRN</div>
        </div>
        <main className="mx-auto max-w-6xl px-8 py-8 print:max-w-none print:p-0">
          {aba === "inicio" && <TelaInicio />}
          {aba === "assistente" && <TelaAssistente />}
          {aba === "painel" && <TelaPainel />}
          {aba === "memoria" && <AbaMemoria />}
        </main>
      </div>
    </div>
  );
}
