import { History, Trash2, FolderOpen, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { margemContribuicao, pontoEquilibrio } from "@/lib/calculos";
import { brl, inteiro } from "@/lib/formato";
import { useEstado } from "./estado";
import { TituloAba } from "./ui";

export function TelaHistorico() {
  const { historico, carregarHistorico, apagarHistorico, salvarHistorico } = useEstado();
  return (
    <div className="space-y-6">
      <TituloAba titulo="Histórico" sub="Negócios salvos neste navegador. Cada Calcular salva uma cópia." acao={<Button variant="outline" onClick={salvarHistorico}><Save className="size-4" /> Salvar o atual</Button>} />
      {historico.length === 0 ? (
        <div className="rounded-2xl bg-card p-8 text-center text-muted-foreground shadow-suave"><History className="mx-auto mb-3 size-8 text-primary" />Nada salvo ainda. Crie um negócio do zero e clique em Calcular.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {historico.map((h) => {
            const mc = margemContribuicao(h.negocio, h.produtos);
            const pe = pontoEquilibrio(h.negocio, mc);
            return (
              <div key={h.id} className="min-w-0 rounded-2xl bg-card p-5 shadow-suave">
                <div className="truncate text-lg font-extrabold">{h.negocio.nome}</div>
                <div className="text-sm text-muted-foreground">{new Date(h.data).toLocaleString("pt-BR")} · {inteiro(h.produtos.length)} produtos</div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div><div className="text-muted-foreground">Faturamento</div><div className="font-bold tabular-nums">{brl(mc.receita)}</div></div>
                  <div><div className="text-muted-foreground">Resultado</div><div className="font-bold tabular-nums">{brl(pe.resultado)}</div></div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => carregarHistorico(h.id)}><FolderOpen className="size-4" /> Abrir</Button>
                  <Button size="sm" variant="outline" onClick={() => { if (confirm(`Apagar "${h.negocio.nome}" do histórico?`)) apagarHistorico(h.id); }}><Trash2 className="size-4" /> Apagar</Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
