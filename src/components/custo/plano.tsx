import { useEffect, useState } from "react";
import { ListChecks, Printer, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { gerarPlanoAcao, monteCarlo, type AcaoPlano, type PrioridadeAcao } from "@/lib/calculos";
import { brl } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { useEstado } from "./estado";

const prioridade: Record<PrioridadeAcao, { rotulo: string; classe: string }> = {
  alta: { rotulo: "Prioridade alta", classe: "bg-destructive/10 text-destructive" },
  media: { rotulo: "Prioridade média", classe: "bg-atencao/10 text-atencao" },
  baixa: { rotulo: "Prioridade baixa", classe: "bg-positivo/10 text-positivo" },
};

function imprimirPlano() {
  const terminar = () => document.body.classList.remove("imprimir-plano");
  document.body.classList.add("imprimir-plano");
  window.addEventListener("afterprint", terminar, { once: true });
  window.print();
  window.setTimeout(terminar, 1500);
}

export function SecaoPlanoAcao() {
  const { negocio, produtos, pMC, resMC, setResMC } = useEstado();
  const [acoes, setAcoes] = useState<AcaoPlano[] | null>(null);
  useEffect(() => { setAcoes(null); }, [negocio, produtos, pMC]);
  const gerar = () => {
    const risco = resMC ?? monteCarlo(negocio, produtos, pMC);
    if (!resMC) setResMC(risco);
    setAcoes(gerarPlanoAcao(negocio, produtos, risco));
  };
  return (
    <section id="sec-plano" className="scroll-mt-32 space-y-5">
      <div className="grid grid-cols-1 items-end gap-3 sm:flex sm:flex-wrap sm:justify-between">
        <div className="min-w-0"><h2 className="text-2xl font-extrabold">Plano de ação</h2><p className="text-muted-foreground">Próximos passos priorizados pelos números do seu negócio.</p></div>
        {acoes && <Button className="no-print w-full sm:w-auto" variant="outline" onClick={imprimirPlano}><Printer className="size-4" /> Imprimir plano de ação</Button>}
      </div>
      {!acoes ? (
        <div className="rounded-2xl bg-card p-8 text-center shadow-suave">
          <ListChecks className="mx-auto size-10 text-primary" />
          <h3 className="mt-3 text-lg font-extrabold">Transforme os indicadores em próximos passos</h3>
          <p className="mx-auto mt-1 max-w-xl text-sm leading-6 text-muted-foreground">O plano considera preços, CMV, margem de segurança, risco, taxas e mix. Cada ação mostra o problema, o impacto possível e o que acompanhar.</p>
          <Button size="lg" className="mt-5" onClick={gerar}><Sparkles className="size-4" /> Gerar plano de ação</Button>
        </div>
      ) : (
        <>
          <div className="grid gap-4">
            {acoes.map((a, i) => <article key={a.id} className="cartao rounded-2xl bg-card p-5 shadow-suave">
              <div className="flex flex-wrap items-center gap-2"><span className="grid size-7 place-items-center rounded-full bg-primary-suave text-xs font-extrabold text-primary">{i + 1}</span><span className={cn("rounded-full px-3 py-1 text-xs font-extrabold", prioridade[a.prioridade].classe)}>{prioridade[a.prioridade].rotulo}</span></div>
              <h3 className="mt-3 text-lg font-extrabold">{a.titulo}</h3>
              <div className="mt-3 grid gap-3 text-sm leading-6 md:grid-cols-2">
                <p><strong className="block text-muted-foreground">Problema encontrado</strong>{a.problema}</p>
                <p><strong className="block text-muted-foreground">Ação recomendada</strong>{a.acao}</p>
                <p><strong className="block text-muted-foreground">Impacto estimado</strong><span className="font-extrabold text-primary">{a.impacto === null ? "Não calculado" : brl(a.impacto)}</span>{a.impactoTexto && <span className="block text-xs text-muted-foreground">{a.impactoTexto}</span>}</p>
                <p><strong className="block text-muted-foreground">Indicador para acompanhar</strong>{a.indicador}</p>
              </div>
            </article>)}
          </div>
          <Button className="no-print" variant="outline" onClick={gerar}><Sparkles className="size-4" /> Atualizar plano de ação</Button>
        </>
      )}
    </section>
  );
}
