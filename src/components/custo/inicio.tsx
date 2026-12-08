import { ArrowRight, BarChart3, ClipboardList, PenLine, Pizza, Wallet } from "lucide-react";
import { useEstado } from "./estado";

const passos = [
  { i: Wallet, t: "Cadastre os custos fixos", d: "Aluguel, salários, juros… e os percentuais sobre a venda." },
  { i: ClipboardList, t: "Cadastre os produtos", d: "Preço, custo variável por unidade e vendas por mês." },
  { i: BarChart3, t: "Veja preço, equilíbrio e risco", d: "Markup, ponto de equilíbrio, cenários e Monte Carlo." },
];
export function TelaInicio() {
  const { restaurar, irPara, criarDoZero } = useEstado();
  return (
    <div className="mx-auto max-w-5xl space-y-10 py-6">
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight">Descubra quanto cobrar, quanto vender e qual o seu risco.</h1>
        <p className="mt-2 text-lg text-muted-foreground">Custeio variável aplicado a negócios de alimentação · Contabilidade de Custos I, PRO3304, DEP/UFRN</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {passos.map((p, k) => (
          <div key={p.t} className="rounded-2xl bg-card p-5 shadow-suave">
            <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full bg-primary-suave text-primary"><p.i className="size-5" /></span><span className="text-sm font-bold text-muted-foreground">Passo {k + 1}</span></div>
            <div className="mt-3 text-lg font-extrabold">{p.t}</div>
            <div className="text-sm text-muted-foreground">{p.d}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <button onClick={() => { restaurar(); irPara("painel"); }} className="group rounded-2xl bg-card p-7 text-left shadow-suave ring-2 ring-primary transition hover:-translate-y-0.5">
          <Pizza className="size-9 text-primary" />
          <div className="mt-4 text-2xl font-extrabold">Ver exemplo: Pizzaria</div>
          <div className="mt-1 text-muted-foreground">Abre o painel já preenchido com a Pizzaria Exemplo.</div>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground">Abrir painel <ArrowRight className="size-4 transition group-hover:translate-x-1" /></div>
        </button>
        <button onClick={criarDoZero} className="group rounded-2xl bg-card p-7 text-left shadow-suave transition hover:-translate-y-0.5">
          <PenLine className="size-9 text-primary" />
          <div className="mt-4 text-2xl font-extrabold">Criar do zero</div>
          <div className="mt-1 text-muted-foreground">Assistente em 2 passos com o seu negócio e os seus produtos.</div>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-input px-5 py-2.5 text-sm font-bold">Começar <ArrowRight className="size-4 transition group-hover:translate-x-1" /></div>
        </button>
      </div>
      <div className="rounded-2xl bg-card p-5 shadow-suave">
        <div className="font-extrabold">Por que custeio variável?</div>
        <p className="mt-1 text-sm text-muted-foreground">Ele separa o que muda a cada venda (custos variáveis) do que existe mesmo sem vender (custos fixos). A margem de contribuição não depende de rateio, por isso é a base do preço, do ponto de equilíbrio e do risco. A absorção aparece só como comparação.</p>
      </div>
    </div>
  );
}
