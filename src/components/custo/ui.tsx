import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useEstado } from "./estado";

export function Cartao({ titulo, children, className, acao }: { titulo?: ReactNode; children: ReactNode; className?: string; acao?: ReactNode }) {
  return (
    <section className={cn("cartao rounded-xl border bg-card p-5 shadow-xs", className)}>
      {(titulo || acao) && <div className="mb-3 flex items-center justify-between gap-3"><h3 className="text-lg font-semibold">{titulo}</h3>{acao}</div>}
      {children}
    </section>
  );
}
export function Numero({ rotulo, valor, detalhe, tom = "padrao" }: { rotulo: string; valor: string; detalhe?: string; tom?: "padrao" | "bom" | "ruim" | "destaque" }) {
  return (
    <div className={cn("cartao rounded-xl border bg-card p-4", tom === "destaque" && "border-primary/40 bg-primary/5")}>
      <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{rotulo}</div>
      <div className={cn("mt-1 font-mono text-2xl font-semibold tabular-nums", tom === "bom" && "text-positivo", tom === "ruim" && "text-destructive", tom === "destaque" && "text-primary")}>{valor}</div>
      {detalhe && <div className="mt-1 text-xs text-muted-foreground">{detalhe}</div>}
    </div>
  );
}
export function TituloAba({ titulo, sub, memoria }: { titulo: string; sub?: string; memoria?: string }) {
  const { irPara } = useEstado();
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
      <div><h2 className="font-display text-3xl font-semibold">{titulo}</h2>{sub && <p className="text-muted-foreground">{sub}</p>}</div>
      {memoria && <button className="no-print text-sm font-medium text-primary underline-offset-4 hover:underline" onClick={() => irPara("memoria", memoria)}>Ver memória de cálculo →</button>}
    </div>
  );
}
/** Campo numérico que aceita vírgula decimal. */
export function CampoNum({ valor, onChange, className, sufixo, ...rest }: { valor: number; onChange: (v: number) => void; className?: string; sufixo?: string; "aria-label"?: string; min?: number }) {
  const fmt = (v: number) => (Number.isFinite(v) ? String(v).replace(".", ",") : "");
  const [txt, setTxt] = useState(fmt(valor));
  useEffect(() => { setTxt((t) => (parse(t) === valor ? t : fmt(valor))); }, [valor]);
  return (
    <div className={cn("relative", className)}>
      <input
        inputMode="decimal"
        className="h-9 w-full rounded-md border border-input bg-background px-2 text-right font-mono text-sm tabular-nums focus:outline-hidden focus:ring-2 focus:ring-ring"
        value={txt}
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

export const Th = ({ children, className }: { children?: ReactNode; className?: string }) => <th className={cn("border-b px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground", className)}>{children}</th>;
export const Td = ({ children, className, num }: { children?: ReactNode; className?: string; num?: boolean }) => <td className={cn("border-b px-3 py-2", num && "text-right font-mono tabular-nums", className)}>{children}</td>;
export const Tabela = ({ children }: { children: ReactNode }) => <div className="overflow-x-auto"><table className="w-full border-collapse text-sm">{children}</table></div>;
export const Leitura = ({ children }: { children: ReactNode }) => <p className="rounded-lg border-l-4 border-primary bg-primary/5 px-4 py-3 text-base">{children}</p>;
