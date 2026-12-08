import { ArrowRight, Pizza } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEstado } from "./estado";

const passos = [
  { t: "Cadastre seus custos fixos", d: "Inclua o que existe mesmo sem vender, como aluguel e salários. Não inclua ingredientes nem taxas cobradas a cada venda." },
  { t: "Cadastre seus produtos", d: "Informe preço, custo variável por unidade e vendas por mês. Com isso, cada produto mostra quanto contribui para o negócio." },
  { t: "Descubra quanto cobrar e quanto precisa vender", d: "Compare o preço atual com o sugerido e veja o ponto de equilíbrio em reais e unidades, respeitando o seu mix de vendas." },
  { t: "Avalie o risco e siga o plano de ação", d: "Teste cenários, simule meses diferentes e receba ações priorizadas com impacto estimado e indicadores para acompanhar." },
];

export function TelaInicio() {
  const { restaurar, irPara, criarDoZero } = useEstado();
  return (
    <div className="mx-auto max-w-5xl space-y-8 py-6">
      <div>
        <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">Descubra quanto cobrar, quanto vender e qual o seu risco.</h1>
        <p className="mt-2 text-base leading-7 text-muted-foreground sm:text-lg">Custeio variável aplicado a negócios de alimentação · Contabilidade de Custos I, PRO3304, DEP/UFRN</p>
      </div>
      <section>
        <h2 className="mb-4 text-2xl font-extrabold">Como usar</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {passos.map((p, k) => (
            <div key={p.t} className="rounded-2xl bg-card p-5 shadow-suave">
              <span className="grid size-9 place-items-center rounded-full bg-primary-suave text-sm font-extrabold text-primary">{k + 1}</span>
              <div className="mt-3 text-lg font-extrabold">{p.t}</div>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{p.d}</p>
            </div>
          ))}
        </div>
      </section>
      <Button size="lg" className="h-14 w-full rounded-full text-lg sm:w-auto sm:px-10" onClick={criarDoZero}>Criar do zero / Começar <ArrowRight className="size-5" /></Button>
      <div className="rounded-2xl bg-card p-6 shadow-suave">
        <div className="text-lg font-extrabold">Por que custeio variável?</div>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Ele separa o que muda a cada venda dos gastos que existem mesmo sem vender. A margem de contribuição não depende de rateio, por isso orienta preço, ponto de equilíbrio, mix e risco. A absorção aparece como comparação para você entender o efeito dos custos fixos em cada produto.</p>
      </div>
      <button onClick={() => { restaurar(); irPara("painel"); }} className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground transition hover:text-primary"><Pizza className="size-4" /> Ver exemplo: Pizzaria</button>
    </div>
  );
}
