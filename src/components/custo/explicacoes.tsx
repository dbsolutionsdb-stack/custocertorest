import { BookOpen, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { AnaliseRegras } from "@/lib/calculos";

export function VerAnalise({ analise }: { analise: AnaliseRegras }) {
  return (
    <Sheet>
      <SheetTrigger asChild><Button variant="outline" size="sm"><ListChecks className="size-4" /> Ver análise</Button></SheetTrigger>
      <SheetContent className="w-full overflow-y-auto p-5 sm:max-w-xl sm:p-6">
        <SheetHeader className="pr-8"><SheetTitle className="text-2xl font-extrabold">{analise.titulo}</SheetTitle><SheetDescription>Leitura automática pelas regras do CustoCerto, usando os dados atuais.</SheetDescription></SheetHeader>
        <div className="mt-6 space-y-3">
          {analise.paragrafos.map((p, i) => <div key={p} className="rounded-2xl bg-card p-4 shadow-suave"><span className="mb-2 grid size-7 place-items-center rounded-full bg-primary-suave text-xs font-extrabold text-primary">{i + 1}</span><p className="text-sm leading-6">{p}</p></div>)}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function EntendaSecao({ titulo, mostra, importancia, calculo, aula }: { titulo: string; mostra: string; importancia: string; calculo: string; aula: string }) {
  const blocos = [["O que esta seção mostra", mostra], ["Por que isso importa", importancia], ["O que entra no cálculo", calculo], ["Referência da aula", aula]] as const;
  return (
    <Dialog>
      <DialogTrigger asChild><button className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"><BookOpen className="size-3.5" /> Entenda esta seção</button></DialogTrigger>
      <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl p-5 sm:max-w-2xl sm:p-6">
        <DialogHeader><DialogTitle className="text-2xl font-extrabold">{titulo}</DialogTitle><DialogDescription>Um guia curto para interpretar os números e decidir.</DialogDescription></DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">{blocos.map(([t, d]) => <div key={t} className="rounded-2xl bg-card p-4 shadow-suave"><h3 className="mb-1 text-sm font-extrabold text-primary">{t}</h3><p className="text-sm leading-6 text-muted-foreground">{d}</p></div>)}</div>
      </DialogContent>
    </Dialog>
  );
}
