import { Play } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { limitarSimulacoes, monteCarlo, type ResultadoMC } from "@/lib/calculos";
import { brl, inteiro, n2, pct } from "@/lib/formato";
import { useEstado } from "./estado";
import { Cartao, CampoNum, Leitura, Numero, TituloAba } from "./ui";

function Histo({ dados, zero }: { dados: ResultadoMC["histResultado"]; zero?: boolean }) {
  const d = dados.map((b) => ({ centro: Math.round(b.centro), contagem: b.contagem, faixa: `${brl(b.inicio)} a ${brl(b.fim)}` }));
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={d} barCategoryGap={1}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="centro" type="number" domain={["dataMin", "dataMax"]} tickFormatter={(v: number) => brl(v).replace(",00", "")} tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip labelFormatter={(_l, p) => (p[0]?.payload as { faixa?: string } | undefined)?.faixa ?? ""} formatter={(v: number) => [inteiro(v), "meses"]} />
          <Bar dataKey="contagem" fill="var(--chart-2)" isAnimationActive={false} />
          {zero && <ReferenceLine x={0} stroke="var(--destructive)" strokeWidth={2} label={{ value: "R$ 0", fill: "var(--destructive)", position: "top", fontSize: 12 }} />}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AbaMonteCarlo() {
  const { negocio, produtos, pMC, setPMC, resMC: r, setResMC } = useEstado();
  const rodar = () => { const n = limitarSimulacoes(pMC.n); setPMC({ ...pMC, n }); setResMC(monteCarlo(negocio, produtos, { ...pMC, n })); };
  const nome = negocio.nome || "o negócio";
  return (
    <div className="space-y-6">
      <TituloAba titulo="6. Simulação Monte Carlo" sub="Distribuições normais (Box-Muller) e padronização z (aulas 14 e 15)." memoria="mem-smc" />
      <Cartao titulo="Parâmetros">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <label className="text-sm"><span className="mb-1 block font-medium">Nº de simulações (1.000 a 50.000)</span><CampoNum aria-label="Número de simulações" valor={pMC.n} onChange={(v) => setPMC({ ...pMC, n: v })} /></label>
          <label className="text-sm"><span className="mb-1 block font-medium">Semente do sorteio</span><CampoNum aria-label="Semente" valor={pMC.semente} onChange={(v) => setPMC({ ...pMC, semente: Math.round(v) })} /></label>
          <label className="text-sm"><span className="mb-1 block font-medium">σ custo (insumos + embalagem)</span><CampoNum aria-label="Desvio custo" sufixo="%" valor={pMC.dpCusto} onChange={(v) => setPMC({ ...pMC, dpCusto: v })} /></label>
          <label className="text-sm"><span className="mb-1 block font-medium">σ volume vendido</span><CampoNum aria-label="Desvio volume" sufixo="%" valor={pMC.dpVolume} onChange={(v) => setPMC({ ...pMC, dpVolume: v })} /></label>
          <div className="text-sm">
            <span className="mb-1 flex items-center justify-between font-medium">σ preço de venda <Switch aria-label="Variar preço" checked={pMC.dpPreco > 0} onCheckedChange={(on) => setPMC({ ...pMC, dpPreco: on ? 5 : 0 })} /></span>
            <CampoNum aria-label="Desvio preço" sufixo="%" valor={pMC.dpPreco} onChange={(v) => setPMC({ ...pMC, dpPreco: Math.max(0, v) })} />
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Médias = valores do cardápio. Cada desvio padrão é um % da média. A mesma semente sempre gera o mesmo resultado.</p>
        <Button className="no-print mt-4" size="lg" onClick={rodar}><Play className="size-4" /> Rodar simulação</Button>
      </Cartao>
      {r && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Numero rotulo="Média do resultado (µ)" valor={brl(r.mu)} tom={r.mu >= 0 ? "bom" : "ruim"} />
            <Numero rotulo="Desvio padrão (σ)" valor={brl(r.sigma)} />
            <Numero rotulo="Mínimo / Máximo" valor={brl(r.min)} detalhe={`máximo ${brl(r.max)}`} />
            <Numero rotulo="Percentis 5% / 95%" valor={brl(r.p5)} detalhe={`P95 ${brl(r.p95)}`} />
            <Numero rotulo="P(prejuízo) – simulação" valor={pct(r.probEmpirica)} detalhe={`${inteiro(r.prejuizos)} de ${inteiro(r.n)} meses`} tom="destaque" />
            <Numero rotulo="z = (0 − µ) / σ" valor={n2(r.z)} />
            <Numero rotulo="P(prejuízo) – normal Φ(z)" valor={pct(r.probNormal)} tom="destaque" />
            <Numero rotulo="Semente usada" valor={String(r.semente)} />
          </div>
          <Leitura>Em {inteiro(r.n)} meses simulados, {nome} teve prejuízo em <strong>{pct(r.probEmpirica)}</strong> deles. Pela aproximação normal, z = {n2(r.z)}, o que corresponde a <strong>{pct(r.probNormal)}</strong> de probabilidade.</Leitura>
          <div className="grid gap-6 lg:grid-cols-2">
            <Cartao titulo="Histograma do resultado mensal (40 faixas)"><Histo dados={r.histResultado} zero /></Cartao>
            <Cartao titulo="Histograma do PE econômico em valor">{r.peInviaveis > 0 && <p className="mb-2 text-xs text-muted-foreground">{inteiro(r.peInviaveis)} iterações sem PE (margem ≤ 0) ficaram fora do gráfico.</p>}<Histo dados={r.histPE} /></Cartao>
          </div>
        </>
      )}
    </div>
  );
}
