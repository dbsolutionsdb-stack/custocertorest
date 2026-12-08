import { HelpCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const passos = [
  ["Comece pelo Início", "Escolha “Ver exemplo: Pizzaria” ou “Criar do zero”."],
  ["Seu negócio", "Custos fixos (operacional, financeira ou depreciação) e percentuais de impostos, app, cartão e lucro."],
  ["Seus produtos", "Preço de venda, custo variável por unidade e vendas por mês. Clique em Calcular."],
  ["Painel", "Resumo, preço e margem, ponto de equilíbrio e risco em uma página. Use as âncoras do topo."],
  ["Risco", "Compare cenários e rode a Simulação Monte Carlo para ver a probabilidade de prejuízo."],
  ["Memória de cálculo", "Confira cada fórmula com os números atuais e imprima tudo em PDF."],
];
export function Guia() {
  return (
    <Dialog>
      <DialogTrigger asChild><Button size="icon" variant="outline" aria-label="Guia de uso"><HelpCircle className="size-5" /></Button></DialogTrigger>
      <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl p-5 sm:p-6">
        <DialogHeader><DialogTitle className="text-xl font-extrabold">Guia de uso</DialogTitle></DialogHeader>
        <ol className="space-y-3">
          {passos.map(([t, d], i) => (
            <li key={t} className="flex gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary-suave text-sm font-extrabold text-primary">{i + 1}</span><div><div className="font-bold">{t}</div><div className="text-sm text-muted-foreground">{d}</div></div></li>
          ))}
        </ol>
      </DialogContent>
    </Dialog>
  );
}
