import { AlertTriangle } from "lucide-react";
import { absorcao, markup } from "@/lib/calculos";
import { brl, n2, pct } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { useEstado } from "./estado";
import { Cartao, Numero, Tabela, Td, Th, TituloAba } from "./ui";

const rotulo = { abaixo: "Abaixo do sugerido", adequado: "Adequado", acima: "Acima do sugerido" };
const cor = { abaixo: "bg-destructive/10 text-destructive", adequado: "bg-positivo/10 text-positivo", acima: "bg-informativo/10 text-informativo" };

export function AbaPrecificacao() {
  const { negocio: n, mc } = useEstado();
  const mk = markup(n, mc);
  const ab = absorcao(n, mc);
  const Linha = ({ r, v, forte, neg }: { r: string; v: number; forte?: boolean; neg?: boolean }) => (
    <tr className={cn(forte && "font-semibold")}><Td>{r}</Td><Td num className={cn(neg && v < 0 && "text-destructive")}>{brl(v)}</Td></tr>
  );
  return (
    <div className="space-y-6">
      <TituloAba titulo="3. Precificação" sub="Mark-up sobre o custo variável e comparação entre custeio variável e por absorção." memoria="mem-markup" />
      <Cartao titulo="A. Mark-up sobre o custo variável (Bruni e Famá)">
        <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Numero rotulo="% custos fixos sobre a venda" valor={pct(mk.pctFixo)} />
          <Numero rotulo="Soma das taxas" valor={pct(mk.soma)} />
          <Numero rotulo="Mark-up divisor" valor={n2(mk.divisor)} />
          <Numero rotulo="Mark-up multiplicador" valor={mk.possivel ? n2(mk.multiplicador) : "—"} tom="destaque" />
        </div>
        {!mk.possivel ? (
          <div className="flex items-center gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-destructive"><AlertTriangle className="size-5" />Mark-up impossível: a soma das taxas ({pct(mk.soma)}) é maior ou igual a 100%. Reduza os percentuais ou o lucro desejado.</div>
        ) : (
          <Tabela>
            <thead><tr><Th>Produto</Th><Th className="text-right">CV</Th><Th className="text-right">Preço sugerido</Th><Th className="text-right">Preço atual</Th><Th className="text-right">Diferença R$</Th><Th className="text-right">Diferença %</Th><Th>Status</Th></tr></thead>
            <tbody>{mk.linhas.map((l) => (
              <tr key={l.id}><Td>{l.nome}</Td><Td num>{brl(l.cv)}</Td><Td num className="font-semibold">{brl(l.sugerido)}</Td><Td num>{brl(l.preco)}</Td><Td num>{brl(l.dif)}</Td><Td num>{pct(l.difPerc)}</Td>
                <Td><span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", cor[l.status])}>{rotulo[l.status]}</span></Td></tr>
            ))}</tbody>
          </Tabela>
        )}
      </Cartao>
      <Cartao titulo="B. Custeio variável × custeio por absorção" acao={null}>
        <p className="mb-3 text-sm text-muted-foreground">Na absorção são rateados por volume apenas os custos fixos não financeiros ({brl(ab.rateavel)}). Os juros ({brl(ab.financeira)}) são despesa financeira do período e entram direto na demonstração de resultado.</p>
        <Tabela>
          <thead><tr><Th>Produto</Th><Th className="text-right">Custo unit. variável (CV)</Th><Th className="text-right">Rateio unit.</Th><Th className="text-right">Custo unit. absorção</Th><Th className="text-right">MCu</Th><Th className="text-right">Lucro unit. absorção</Th></tr></thead>
          <tbody>{ab.linhas.map((l) => (
            <tr key={l.id}><Td>{l.nome}</Td><Td num>{brl(l.cv)}</Td><Td num>{brl(l.rateioUnit)}</Td><Td num>{brl(l.custoAbs)}</Td><Td num className="font-semibold">{brl(l.mcu)}</Td><Td num className={cn(l.lucroAbs < 0 && "text-destructive")}>{brl(l.lucroAbs)}</Td></tr>
          ))}</tbody>
        </Tabela>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div><h4 className="mb-2 font-semibold">DRE – Custeio variável</h4><Tabela><tbody>
            <Linha r="Receita" v={mc.receita} />
            <Linha r="(−) Custos variáveis" v={-mc.cvTotal} />
            <Linha r="(−) Despesas variáveis" v={-mc.dvTotal} />
            <Linha r="(=) Margem de contribuição" v={mc.mcTotal} forte />
            <Linha r="(−) Custos e despesas fixas" v={-ab.cfTotal} />
            <Linha r="(=) Resultado" v={ab.resultadoVariavel} forte neg />
          </tbody></Tabela></div>
          <div><h4 className="mb-2 font-semibold">DRE – Custeio por absorção</h4><Tabela><tbody>
            <Linha r="Receita" v={mc.receita} />
            <Linha r="(−) Custo dos produtos (CV + fixo rateado)" v={-ab.custoProdutosAbs} />
            <Linha r="(−) Despesas variáveis" v={-mc.dvTotal} />
            <Linha r="(=) Resultado operacional" v={ab.resultadoOperacionalAbs} forte />
            <Linha r="(−) Despesas financeiras (juros)" v={-ab.financeira} />
            <Linha r="(=) Resultado" v={ab.resultadoAbs} forte neg />
          </tbody></Tabela></div>
        </div>
        <p className="mt-4 rounded-lg bg-muted p-4 text-sm">Como toda a produção do mês é vendida, o resultado é o mesmo nos dois métodos. A diferença está na informação para decisão: na absorção, o custo unitário depende do critério de rateio e muda se o volume mudar, enquanto a margem de contribuição não depende de rateio. Por isso o custeio variável é usado como base deste sistema.</p>
      </Cartao>
    </div>
  );
}
