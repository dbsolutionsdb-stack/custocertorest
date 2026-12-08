import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { margemContribuicao, type Negocio, type Produto, type ParamCenarios, type ParamMC, type ResultadoMC } from "@/lib/calculos";
import { negocioExemplo, cardapioExemplo, cenariosExemplo, mcExemplo, negocioVazio, cardapioVazio } from "@/lib/exemplo";

export type Aba = "inicio" | "assistente" | "painel" | "memoria" | "historico";
interface Estado {
  negocio: Negocio; setNegocio: (n: Negocio) => void;
  produtos: Produto[]; setProdutos: (p: Produto[]) => void;
  pCen: ParamCenarios; setPCen: (p: ParamCenarios) => void;
  pMC: ParamMC; setPMC: (p: ParamMC) => void;
  resMC: ResultadoMC | null; setResMC: (r: ResultadoMC | null) => void;
  mc: ReturnType<typeof margemContribuicao>;
  aba: Aba; irPara: (a: Aba, ancora?: string) => void;
  historico: ItemHist[]; salvarHistorico: () => void; carregarHistorico: (id: string) => void; apagarHistorico: (id: string) => void;
  restaurar: () => void; criarDoZero: () => void;
}
export interface ItemHist { id: string; data: string; negocio: Negocio; produtos: Produto[] }
const CHAVE_H = "custocerto:historico";
const Ctx = createContext<Estado | null>(null);
const CHAVE = "custocerto:v2";

export function EstadoProvider({ children }: { children: ReactNode }) {
  const [negocio, setNegocio] = useState(negocioExemplo);
  const [produtos, setProdutos] = useState(cardapioExemplo);
  const [pCen, setPCen] = useState(cenariosExemplo);
  const [pMC, setPMC] = useState(mcExemplo);
  const [resMC, setResMC] = useState<ResultadoMC | null>(null);
  const [aba, setAba] = useState<Aba>("inicio");
  const [carregado, setCarregado] = useState(false);
  const [historico, setHistorico] = useState<ItemHist[]>([]);
  useEffect(() => { try { const h = localStorage.getItem(CHAVE_H); if (h) setHistorico(JSON.parse(h) as ItemHist[]); } catch { /* ignora */ } }, []);
  const gravarH = (h: ItemHist[]) => { setHistorico(h); try { localStorage.setItem(CHAVE_H, JSON.stringify(h)); } catch { /* ignora */ } };
  const salvarHistorico = () => {
    const nome = negocio.nome.trim() || "Sem nome";
    const item: ItemHist = { id: Math.random().toString(36).slice(2, 9), data: new Date().toISOString(), negocio: { ...negocio, nome }, produtos };
    gravarH([item, ...historico.filter((h) => JSON.stringify([h.negocio, h.produtos]) !== JSON.stringify([item.negocio, item.produtos]))].slice(0, 50));
  };
  const carregarHistorico = (id: string) => { const h = historico.find((x) => x.id === id); if (h) { setNegocio(h.negocio); setProdutos(h.produtos); setAba("painel"); window.scrollTo({ top: 0 }); } };
  const apagarHistorico = (id: string) => gravarH(historico.filter((x) => x.id !== id));

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CHAVE);
      if (raw) {
        const d = JSON.parse(raw) as { negocio?: Negocio; produtos?: Produto[]; pCen?: ParamCenarios; pMC?: ParamMC };
        if (d.negocio) setNegocio(d.negocio);
        if (d.produtos) setProdutos(d.produtos);
        if (d.pCen) setPCen(d.pCen);
        if (d.pMC) setPMC(d.pMC);
      }
    } catch { /* ignora */ }
    setCarregado(true);
  }, []);
  useEffect(() => {
    if (!carregado) return;
    try { localStorage.setItem(CHAVE, JSON.stringify({ negocio, produtos, pCen, pMC })); } catch { /* ignora */ }
  }, [negocio, produtos, pCen, pMC, carregado]);
  useEffect(() => { setResMC(null); }, [negocio, produtos]);

  const mc = useMemo(() => margemContribuicao(negocio, produtos), [negocio, produtos]);
  const irPara = (a: Aba, ancora?: string) => {
    setAba(a);
    setTimeout(() => {
      const el = ancora ? document.getElementById(ancora) : null;
      if (el instanceof HTMLDetailsElement) el.open = true;
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      else window.scrollTo({ top: 0 });
    }, 50);
  };
  const restaurar = () => { setNegocio(negocioExemplo()); setProdutos(cardapioExemplo()); setPCen(cenariosExemplo()); setPMC(mcExemplo()); setResMC(null); };
  const criarDoZero = () => { setNegocio(negocioVazio()); setProdutos(cardapioVazio()); setResMC(null); setAba("assistente"); window.scrollTo({ top: 0 }); };

  return <Ctx.Provider value={{ negocio, setNegocio, produtos, setProdutos, pCen, setPCen, pMC, setPMC, resMC, setResMC, mc, aba, irPara, historico, salvarHistorico, carregarHistorico, apagarHistorico, restaurar, criarDoZero }}>{children}</Ctx.Provider>;
}
export function useEstado() { const c = useContext(Ctx); if (!c) throw new Error("EstadoProvider ausente"); return c; }
export const novoId = () => Math.random().toString(36).slice(2, 9);
