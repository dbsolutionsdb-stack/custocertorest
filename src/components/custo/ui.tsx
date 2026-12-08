import { useEffect, useState, type ReactNode } from "react";
import { CircleHelp } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { ClassificacaoReferencia } from "@/lib/calculos";
import { cn } from "@/lib/utils";
import { useEstado } from "./estado";

export function Ajuda({ titulo, children }: { titulo: string; children: ReactNode }) {
  const conteudo = <div className="space-y-1"><strong className="block">{titulo}</strong><div>{children}</div></div>;
  return (
    <TooltipProvider delayDuration={150}>
      <Popover>
        <Tooltip>
          <TooltipTrigger asChild>
            <PopoverTrigger asChild>
              <button type="button" className="no-print inline-flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-primary-suave hover:text-primary" aria-label={`Entenda: ${titulo}`}>
                <CircleHelp className="size-4" />
              </button>
            </PopoverTrigger>
          </TooltipTrigger>
          <TooltipContent side="top" className="z-[70] max-w-80 whitespace-normal p-3 text-left font-normal leading-relaxed">{conteudo}</TooltipContent>
        </Tooltip>
        <PopoverContent side="bottom" align="start" className="z-[70] w-80 max-w-[calc(100vw-2rem)] text-sm font-normal leading-relaxed">{conteudo}</PopoverContent>
      </Popover>
    </TooltipProvider>
  );
}

export function Selo({ classe }: { classe: ClassificacaoReferencia }) {
  return <span className={cn("inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-extrabold", classe.tom === "bom" && "bg-positivo/10 text-positivo", classe.tom === "atencao" && "bg-atencao/10 text-atencao", classe.tom === "ruim" && "bg-destructive/10 text-destructive")}>{classe.faixa}</span>;
}

export function Cartao({ titulo, children, className, acao }: { titulo?: ReactNode; children: ReactNode; className?: string; acao?: ReactNode }) {
  return (
    <section className={cn("cartao min-w-0 rounded-2xl bg-card p-4 shadow-suave sm:p-6", className)}>
      {(titulo || acao) && <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3"><h3 className="min-w-0 text-lg font-extrabold">{titulo}</h3>{acao && <div className="shrink-0">{acao}</div>}</div>}
      {children}
    </section>
  );
}

export function Numero({ rotulo, valor, detalhe, tom = "padrao", ajuda, selo }: { rotulo: string; valor: string; detalhe?: string; tom?: "padrao" | "bom" | "ruim" | "destaque"; ajuda?: ReactNode; selo?: ClassificacaoReferencia }) {
  return (
    <div className={cn("cartao min-w-0 rounded-2xl bg-card p-4 shadow-suave sm:p-5", tom === "destaque" && "ring-1 ring-primary/30")}>
      <div className="flex min-w-0 items-center gap-1 text-sm font-semibold text-muted-foreground"><span className="min-w-0">{rotulo}</span>{ajuda && <Ajuda titulo={rotulo}>{ajuda}</Ajuda>}</div>
      <div className="mt-2 flex min-w-0 flex-wrap items-center gap-2">
        <div className={cn("min-w-0 text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl", tom === "bom" && "text-positivo", tom === "ruim" && "text-destructive", tom === "destaque" && "text-primary")}>{valor}</div>
        {selo && <Selo classe={selo} />}
      </div>
      {detalhe && <div className="mt-1 text-xs text-muted-foreground">{detalhe}</div>}
    </div>
  );
}

export function TituloAba({ titulo, sub, memoria, acao }: { titulo: string; sub?: string; memoria?: string; acao?: ReactNode }) {
  const { irPara } = useEstado();
  return (
    <div className="mb-4 grid grid-cols-1 items-end gap-3 sm:flex sm:flex-wrap sm:justify-between">
      <div className="min-w-0"><h2 className="text-2xl font-extrabold">{titulo}</h2>{sub && <p className="text-muted-foreground">{sub}</p>}</div>
      <div className="no-print flex min-w-0 flex-wrap items-center gap-3">{acao}{memoria && <button className="text-sm font-medium text-primary underline-offset-4 hover:underline" onClick={() => irPara("memoria", memoria)}>Ver memória de cálculo →</button>}</div>
    </div>
  );
}

/** Campo numérico que aceita vírgula decimal. */
export function CampoNum({ valor, onChange, className, sufixo, placeholder, ...rest }: { valor: number; onChange: (v: number) => void; className?: string; sufixo?: string; placeholder?: string; "aria-label"?: string; min?: number }) {
  const fmt = (v: number) => (Number.isFinite(v) ? String(v).replace(".", ",") : "");
  const [txt, setTxt] = useState(fmt(valor));
  useEffect(() => { setTxt((t) => (parse(t) === valor ? t : fmt(valor))); }, [valor]);
  return (
    <div className={cn("relative min-w-0", className)}>
      <input
        inputMode="decimal"
        className="h-10 w-full rounded-xl border border-input bg-card px-3 text-right placeholder:text-muted-foreground/60 text-sm tabular-nums focus:outline-hidden focus:ring-2 focus:ring-ring"
        value={txt}
        placeholder={placeholder}
        aria-label={rest["aria-label"]}
        onChange={(e) => { setTxt(e.target.value); const v = parse(e.target.value); if (Number.isFinite(v)) onChange(v); }}
        onBlur={() => setTxt(fmt(valor))}
        style={sufixo ? { paddingRight: "1.8rem" } : undefined}
      />
      {sufixo && <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">{sufixo}</span>}
    </div>
  );
}
function parse(t: string) { const s = t.trim().replace(/\./g, "").replace(",", "."); return s === "" || s === "-" ? NaN : Number(s); }

export const Th = ({ children, className, ajuda }: { children?: ReactNode; className?: string; ajuda?: ReactNode }) => <th className={cn("border-b px-3 py-3 text-left text-xs font-bold text-muted-foreground", className)}><span className="inline-flex items-center gap-1">{children}{ajuda && <Ajuda titulo={typeof children === "string" ? children : "Indicador"}>{ajuda}</Ajuda>}</span></th>;
export const Td = ({ children, className, num }: { children?: ReactNode; className?: string; num?: boolean }) => <td className={cn("border-b border-border/70 px-3 py-3", num && "whitespace-nowrap text-right tabular-nums", className)}>{children}</td>;
export const Tabela = ({ children }: { children: ReactNode }) => <div className="w-full min-w-0 overflow-x-auto overscroll-x-contain"><table className="w-full min-w-max border-collapse text-sm">{children}</table></div>;
export const Leitura = ({ children }: { children: ReactNode }) => <p className="rounded-2xl bg-primary-suave px-4 py-4 text-sm leading-6 sm:px-5 sm:text-base">{children}</p>;
