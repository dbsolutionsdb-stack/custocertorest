import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Calculator, FileText, History, Home, ListChecks, Menu, Printer, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { EstadoProvider, useEstado, type Aba } from "@/components/custo/estado";
import { TelaInicio } from "@/components/custo/inicio";
import { TelaAssistente } from "@/components/custo/assistente";
import { TelaPainel } from "@/components/custo/painel";
import { AbaMemoria } from "@/components/custo/memoria";
import { TelaHistorico } from "@/components/custo/historico";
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

const telas: [Aba, string, LucideIcon, string?][] = [["inicio", "Início", Home], ["painel", "Painel", Calculator], ["painel", "Plano de ação", ListChecks, "sec-plano"], ["memoria", "Memória de cálculo", FileText], ["historico", "Histórico", History]];

function imprimir(irPara: (a: Aba) => void, aba: Aba) {
  if (aba !== "memoria") irPara("memoria");
  setTimeout(() => {
    document.querySelectorAll<HTMLDetailsElement>("details.memoria-secao").forEach((d) => { d.open = true; });
    window.print();
  }, 200);
}

function App() {
  const { aba, irPara, negocio } = useEstado();
  const [menuAberto, setMenuAberto] = useState(false);
  const ativa = (id: Aba, ancora?: string) => (aba === id && !ancora) || (id === "painel" && aba === "assistente" && !ancora);
  return (
    <div className="min-h-screen min-w-0 bg-background">
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-56 flex-col border-r bg-card px-3 py-5 lg:flex">
        <div className="px-3"><Logo /></div>
        <nav className="mt-8 space-y-1" aria-label="Telas">
          {telas.map(([id, r, I, ancora]) => (
            <button key={r} onClick={() => irPara(id, ancora)} aria-current={ativa(id, ancora) ? "page" : undefined}
              className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition", ativa(id, ancora) ? "bg-primary-suave text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
              <I className="size-5 shrink-0" /><span className="min-w-0">{r}</span>
            </button>
          ))}
        </nav>
        <div className="mt-auto px-3 text-xs text-muted-foreground">PRO3304 · DEP/UFRN</div>
      </aside>
      <div className="min-w-0 lg:pl-56 print:pl-0">
        <header className="no-print sticky top-0 z-20 flex h-16 items-center gap-2 border-b bg-card/95 px-4 backdrop-blur sm:px-6 lg:justify-end lg:px-8">
          <div className="min-w-0 lg:hidden"><Logo /></div>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <Button variant="outline" className="hidden lg:inline-flex" onClick={() => imprimir(irPara, aba)}><Printer className="size-4" /> Imprimir memória / PDF</Button>
            <Button size="icon" variant="outline" className="lg:hidden" aria-label="Imprimir memória ou salvar em PDF" onClick={() => imprimir(irPara, aba)}><Printer className="size-4" /></Button>
            <Guia />
            <Sheet open={menuAberto} onOpenChange={setMenuAberto}>
              <SheetTrigger asChild><Button size="icon" variant="outline" className="lg:hidden" aria-label="Abrir menu"><Menu className="size-5" /></Button></SheetTrigger>
              <SheetContent side="left" className="w-[18rem] max-w-[85vw] p-5 lg:hidden">
                <SheetTitle className="sr-only">Menu principal</SheetTitle>
                <div className="px-3"><Logo /></div>
                <nav className="mt-8 space-y-1" aria-label="Telas do menu móvel">
                  {telas.map(([id, r, I, ancora]) => (
                    <button key={r} onClick={() => { setMenuAberto(false); irPara(id, ancora); }} aria-current={ativa(id, ancora) ? "page" : undefined}
                      className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold transition", ativa(id, ancora) ? "bg-primary-suave text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
                      <I className="size-5 shrink-0" /><span className="min-w-0">{r}</span>
                    </button>
                  ))}
                </nav>
                <div className="mt-8 px-3 text-xs text-muted-foreground">PRO3304 · DEP/UFRN</div>
              </SheetContent>
            </Sheet>
          </div>
        </header>
        <div className="so-print mb-4 border-b-2 border-primary pb-2">
          <div className="text-2xl font-extrabold text-primary">custocerto · {negocio.nome}</div>
          <div className="text-sm">Memória de cálculo · Contabilidade de Custos I, PRO3304, DEP/UFRN</div>
        </div>
        <main className="mx-auto min-w-0 max-w-6xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8 print:max-w-none print:p-0">
          {aba === "inicio" && <TelaInicio />}
          {aba === "assistente" && <TelaAssistente />}
          {aba === "painel" && <TelaPainel />}
          {aba === "memoria" && <AbaMemoria />}
          {aba === "historico" && <TelaHistorico />}
        </main>
      </div>
    </div>
  );
}
