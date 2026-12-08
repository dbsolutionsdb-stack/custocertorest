import { Cartao } from "./ui";
import { useEstado } from "./estado";

const passos = [
  "Preencha os custos fixos e os percentuais sobre a venda na aba Negócio.",
  "Cadastre os produtos na aba Cardápio.",
  "Veja na aba Precificação o preço sugerido e a comparação entre os métodos.",
  "Veja na aba Ponto de Equilíbrio o mínimo que precisa ser vendido.",
  "Teste os cenários pessimista, regular e otimista na aba Cenários.",
  "Rode a Simulação Monte Carlo para ver a probabilidade de prejuízo.",
  "Consulte a Memória de Cálculo para conferir cada fórmula.",
];
export function AbaCapa() {
  const { irPara } = useEstado();
  const destinos = ["negocio", "cardapio", "preco", "pe", "cenarios", "mc", "memoria"] as const;
  return (
    <div className="space-y-6">
      <header className="rounded-2xl bg-primary px-8 py-10 text-primary-foreground">
        <div className="text-sm font-medium uppercase tracking-[0.2em] opacity-80">Simulador de Custos, Preço e Risco para Negócios de Alimentação</div>
        <h1 className="mt-2 font-display text-5xl font-semibold">CustoCerto</h1>
        <p className="mt-3 text-xl opacity-95">Ferramenta de apoio à decisão baseada em custeio variável</p>
        <p className="mt-4 text-sm opacity-80">Disciplina: Contabilidade de Custos I – PRO3304 – DEP/UFRN</p>
      </header>
      <div className="grid gap-6 md:grid-cols-2">
        <Cartao titulo="Para que serve">
          <p className="text-muted-foreground">O CustoCerto ajuda o dono de um negócio de alimentação — pizzaria, hamburgueria, lanchonete, doceria ou delivery — a responder quatro perguntas:</p>
          <ol className="mt-3 list-decimal space-y-1 pl-5 font-medium">
            <li>Quanto devo cobrar em cada produto?</li>
            <li>Quanto preciso vender no mês para não ter prejuízo?</li>
            <li>O que acontece se os insumos ficarem mais caros?</li>
            <li>Qual a chance de eu fechar o mês no prejuízo?</li>
          </ol>
        </Cartao>
        <Cartao titulo="Método de custeio escolhido e por quê">
          <p>O sistema usa o <strong>custeio variável</strong> como base de decisão. Ele separa custos variáveis (que mudam com cada pizza vendida) de custos fixos (que existem mesmo sem vender) e calcula a <strong>margem de contribuição</strong>. Essa margem é a base do ponto de equilíbrio, da relação custo-volume-lucro, do mark-up e da análise de risco.</p>
          <p className="mt-2 text-muted-foreground">O custeio por absorção aparece na aba 3 apenas como comparação. O rateio dos custos fixos pode distorcer a decisão de preço e de mix, e é exatamente isso que o sistema mostra.</p>
        </Cartao>
      </div>
      <div>
        <h3 className="mb-3 text-lg font-semibold">Passo a passo de uso</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {passos.map((p, i) => (
            <button key={i} onClick={() => irPara(destinos[i] ?? "capa")} className="cartao rounded-xl border bg-card p-4 text-left transition hover:border-primary">
              <div className="font-display text-3xl font-semibold text-primary">{i + 1}</div>
              <div className="mt-1 text-sm">{p}</div>
            </button>
          ))}
        </div>
      </div>
      <Cartao titulo="Conteúdos da disciplina aplicados">
        <p>Custeio variável e por absorção, margem de contribuição, ponto de equilíbrio (operacional, econômico e financeiro, em quantidade e em valor, com vários produtos), mark-up (multiplicador e divisor), análise de variação de parâmetros e Simulação Monte Carlo com padronização z.</p>
      </Cartao>
      <footer className="border-t pt-4 text-xs text-muted-foreground">Referências: Martins (2018), Contabilidade de Custos; Clóvis (2013), Contabilidade de Custos; Bruni e Famá (2019), Gestão de Custos e Formação de Preços; Blank e Tarquin (2009), Engenharia Econômica; Montgomery et al. (2009).</footer>
    </div>
  );
}
