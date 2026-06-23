import { useState, useCallback, useRef, useEffect } from "react";

// ===================== INITIAL DATA =====================
const initialClientes = [
  { id: 1, nome: "Carlos Mendes", telefone: "+31 6 1234 5678", nacionalidade: "Brasileiro", origem: "WhatsApp", data_criacao: "2024-11-01", observacoes: "Cliente fiel, sempre pontual" },
  { id: 2, nome: "Jan de Vries", telefone: "+31 6 9876 5432", nacionalidade: "Holandês", origem: "Loja", data_criacao: "2024-12-10", observacoes: "" },
  { id: 3, nome: "Ana Lima", telefone: "+31 6 5555 1234", nacionalidade: "Brasileiro", origem: "Indicação", data_criacao: "2025-01-05", observacoes: "Veio indicada pelo Carlos" },
];

const initialBikes = [
  { id: 1, cliente_id: 1, marca: "Gazelle", modelo: "Ultimate C380+", numero_serie: "GZL-2023-001", cor: "Preto", data_compra: "2023-03-15", observacoes: "Motor Bosch Performance Line" },
  { id: 2, cliente_id: 1, marca: "Sparta", modelo: "Ion RX", numero_serie: "SPA-2022-449", cor: "Azul", data_compra: "2022-08-20", observacoes: "" },
  { id: 3, cliente_id: 2, marca: "Batavus", modelo: "Finez E-go Power", numero_serie: "BAT-2024-112", cor: "Prata", data_compra: "2024-01-10", observacoes: "" },
  { id: 4, cliente_id: 3, marca: "Gazelle", modelo: "Arroyo C7+", numero_serie: "GZL-2023-772", cor: "Branco", data_compra: "2023-09-01", observacoes: "Bateria externa adicional" },
];

const initialOS = [
  { id: 1, cliente_id: 1, bike_id: 1, titulo_problema: "Bateria não carrega", descricao_problema: "Cliente relata que a bateria para de carregar após 80%", status: "EM_REPARO", valor_total: 95, data_abertura: "2025-01-10", data_inicio: "2025-01-11", data_finalizacao: null, observacoes: "Aguardando peça do fornecedor" },
  { id: 2, cliente_id: 2, bike_id: 3, titulo_problema: "Freio traseiro falhando", descricao_problema: "Freio hidráulico perdendo pressão", status: "DIAGNOSTICO", valor_total: null, data_abertura: "2025-01-12", data_inicio: "2025-01-12", data_finalizacao: null, observacoes: "" },
  { id: 3, cliente_id: 3, bike_id: 4, titulo_problema: "Motor sem resposta", descricao_problema: "Motor elétrico não liga, display apaga ao pedalar", status: "NOVO", valor_total: null, data_abertura: "2025-01-13", data_inicio: null, data_finalizacao: null, observacoes: "Chegou hoje de manhã" },
  { id: 4, cliente_id: 1, bike_id: 2, titulo_problema: "Revisão geral + troca corrente", descricao_problema: "Revisão anual completa + corrente desgastada", status: "PRONTO", valor_total: 75, data_abertura: "2025-01-08", data_inicio: "2025-01-08", data_finalizacao: null, observacoes: "Pronto para retirada" },
];

const initialServicos = [
  { id: 1, os_id: 1, descricao: "Diagnóstico sistema bateria", pecas_utilizadas: "", valor: 35, data: "2025-01-11" },
  { id: 1, os_id: 1, descricao: "Substituição célula BMS", pecas_utilizadas: "BMS Controller Bosch", valor: 60, data: "2025-01-11" },
];

const initialLembretes = [
  { id: 1, cliente_id: 1, bike_id: 1, os_id: null, data_lembrete: "2025-07-10", descricao: "Revisão semestral - Gazelle Ultimate C380+", status: "PENDENTE" },
];

// ===================== STATUS CONFIG =====================
const STATUS_CONFIG = {
  NOVO: { label: "Novo", color: "#6366F1", bg: "#1e1f3a", dot: "#6366F1" },
  AGUARDANDO_CHEGADA: { label: "Aguardando", color: "#F59E0B", bg: "#2a2010", dot: "#F59E0B" },
  DIAGNOSTICO: { label: "Diagnóstico", color: "#3B82F6", bg: "#0f1f3a", dot: "#3B82F6" },
  EM_REPARO: { label: "Em Reparo", color: "#EC4899", bg: "#2a0f1f", dot: "#EC4899" },
  PRONTO: { label: "Pronto", color: "#22C55E", bg: "#0f2a1a", dot: "#22C55E" },
  FINALIZADO: { label: "Finalizado", color: "#6B7280", bg: "#1a1a1a", dot: "#6B7280" },
};

const STATUS_ORDER = ["NOVO", "AGUARDANDO_CHEGADA", "DIAGNOSTICO", "EM_REPARO", "PRONTO", "FINALIZADO"];

// ===================== UTILS =====================
function formatCurrency(val) {
  if (val == null || val === "") return "—";
  return `€ ${Number(val).toFixed(2).replace(".", ",")}`;
}
function today() {
  return new Date().toISOString().split("T")[0];
}
function genId(arr) {
  return arr.length > 0 ? Math.max(...arr.map(i => i.id)) + 1 : 1;
}

// ===================== ICONS =====================
const Icon = ({ name, size = 16, color = "currentColor" }) => {
  const icons = {
    zap: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
    plus: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    search: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    grid: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
    kanban: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><rect x="3" y="3" width="5" height="18"/><rect x="10" y="3" width="5" height="11"/><rect x="17" y="3" width="5" height="14"/></svg>,
    users: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
    bike: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 0 0-1 1v5.5"/><path d="M5.5 17.5 L10 10 L13 6 L17 6"/><path d="M10 10 L18.5 17.5"/></svg>,
    bell: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
    x: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>,
    arrow_right: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
    edit: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    trash: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>,
    whatsapp: <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12.004 2C6.479 2 2 6.479 2 12.004a9.952 9.952 0 0 0 1.376 5.016L2 22l5.118-1.342A9.952 9.952 0 0 0 12.004 22C17.525 22 22 17.521 22 12.004 22 6.479 17.525 2 12.004 2z"/></svg>,
    chart: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
    clock: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
    phone: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.62 1h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>,
    info: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
    flag: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>,
    chevron_right: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><polyline points="9 18 15 12 9 6"/></svg>,
    drag: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><circle cx="9" cy="5" r="1" fill={color}/><circle cx="9" cy="12" r="1" fill={color}/><circle cx="9" cy="19" r="1" fill={color}/><circle cx="15" cy="5" r="1" fill={color}/><circle cx="15" cy="12" r="1" fill={color}/><circle cx="15" cy="19" r="1" fill={color}/></svg>,
    euro: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><path d="M4 10h12"/><path d="M4 14h9"/><path d="M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2"/></svg>,
  };
  return icons[name] || null;
};

// ===================== MAIN APP =====================
export default function App() {
  const [clientes, setClientes] = useState(initialClientes);
  const [bikes, setBikes] = useState(initialBikes);
  const [os, setOS] = useState(initialOS);
  const [servicos, setServicos] = useState(initialServicos);
  const [lembretes, setLembretes] = useState(initialLembretes);

  const [currentView, setCurrentView] = useState("kanban");
  const [selectedId, setSelectedId] = useState(null);
  const [showNovaOS, setShowNovaOS] = useState(false);
  const [showOSDetail, setShowOSDetail] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearch, setShowSearch] = useState(false);

  // SEARCH
  useEffect(() => {
    if (!searchQuery.trim()) { setSearchResults([]); return; }
    const q = searchQuery.toLowerCase();
    const results = [];
    clientes.forEach(c => {
      if (c.nome.toLowerCase().includes(q) || c.telefone.includes(q)) {
        results.push({ type: "cliente", label: c.nome, sub: c.telefone, id: c.id });
      }
    });
    bikes.forEach(b => {
      const c = clientes.find(x => x.id === b.cliente_id);
      if (b.modelo.toLowerCase().includes(q) || b.marca.toLowerCase().includes(q) || (b.numero_serie && b.numero_serie.toLowerCase().includes(q))) {
        results.push({ type: "bike", label: `${b.marca} ${b.modelo}`, sub: c ? c.nome : "", id: b.id });
      }
    });
    os.forEach(o => {
      if (o.titulo_problema.toLowerCase().includes(q) || String(o.id).includes(q)) {
        const c = clientes.find(x => x.id === o.cliente_id);
        results.push({ type: "os", label: `OS #${o.id} - ${o.titulo_problema}`, sub: c ? c.nome : "", id: o.id });
      }
    });
    setSearchResults(results.slice(0, 8));
  }, [searchQuery]);

  const getClienteById = id => clientes.find(c => c.id === id);
  const getBikeById = id => bikes.find(b => b.id === id);
  const getBikesByCliente = id => bikes.filter(b => b.cliente_id === id);
  const getOSByCliente = id => os.filter(o => o.cliente_id === id);
  const getOSByBike = id => os.filter(o => o.bike_id === id);

  const createOS = (data) => {
    let clienteId = data.cliente_id;
    let bikeId = data.bike_id;

    if (!clienteId) {
      const novo = { id: genId(clientes), nome: data.nome_cliente || "Cliente", telefone: data.telefone || "", nacionalidade: "Brasileiro", origem: "WhatsApp", data_criacao: today(), observacoes: "" };
      setClientes(prev => [...prev, novo]);
      clienteId = novo.id;
    }
    if (!bikeId && data.nova_bike_modelo) {
      const novaBike = { id: genId(bikes), cliente_id: clienteId, marca: data.nova_bike_marca || "", modelo: data.nova_bike_modelo, numero_serie: "", cor: "", data_compra: today(), observacoes: "" };
      setBikes(prev => [...prev, novaBike]);
      bikeId = novaBike.id;
    }

    const novaOS = {
      id: genId(os),
      cliente_id: clienteId,
      bike_id: bikeId,
      titulo_problema: data.titulo_problema,
      descricao_problema: data.descricao_problema || "",
      status: "NOVO",
      valor_total: data.valor_total || null,
      data_abertura: today(),
      data_inicio: null,
      data_finalizacao: null,
      observacoes: "",
    };
    setOS(prev => [...prev, novaOS]);
    return novaOS;
  };

  const updateOSStatus = (osId, newStatus) => {
    setOS(prev => prev.map(o => {
      if (o.id !== osId) return o;
      const updates = { ...o, status: newStatus };
      if (newStatus === "EM_REPARO" && !o.data_inicio) updates.data_inicio = today();
      if (newStatus === "FINALIZADO") {
        updates.data_finalizacao = today();
        // Create auto reminder
        const osItem = prev.find(x => x.id === osId);
        if (osItem) {
          const reminderDate = new Date();
          reminderDate.setMonth(reminderDate.getMonth() + 6);
          const rem = {
            id: genId(lembretes),
            cliente_id: osItem.cliente_id,
            bike_id: osItem.bike_id,
            os_id: osId,
            data_lembrete: reminderDate.toISOString().split("T")[0],
            descricao: `Revisão semestral - OS #${osId}`,
            status: "PENDENTE",
          };
          setLembretes(prev => [...prev, rem]);
        }
      }
      return updates;
    }));
  };

  const moveCard = (osId, targetStatus) => {
    updateOSStatus(osId, targetStatus);
  };

  const lembretesPendentes = lembretes.filter(l => l.status === "PENDENTE").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "#0F1117", color: "#E2E8F0", fontFamily: "'Inter', system-ui, sans-serif", overflow: "hidden" }}>
      {/* TOP BAR */}
      <div style={{ height: 56, background: "#0F1117", borderBottom: "1px solid #1E2130", display: "flex", alignItems: "center", padding: "0 16px", gap: 12, flexShrink: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 8 }}>
          <div style={{ width: 28, height: 28, background: "linear-gradient(135deg, #22C55E, #16A34A)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="zap" size={14} color="#fff" />
          </div>
          <span style={{ fontWeight: 700, fontSize: 14, letterSpacing: "-0.5px", color: "#fff" }}>VoltBike<span style={{ color: "#22C55E" }}>CRM</span></span>
        </div>

        {/* SEARCH */}
        <div style={{ flex: 1, maxWidth: 400, position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", background: "#1E2130", borderRadius: 8, padding: "6px 12px", gap: 8, border: "1px solid #2D3748", cursor: "text" }}
            onClick={() => setShowSearch(true)}>
            <Icon name="search" size={14} color="#8B92A5" />
            <input
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); setShowSearch(true); }}
              onFocus={() => setShowSearch(true)}
              onBlur={() => setTimeout(() => setShowSearch(false), 200)}
              placeholder="Buscar cliente, bike, OS..."
              style={{ background: "transparent", border: "none", outline: "none", color: "#E2E8F0", fontSize: 13, width: "100%" }}
            />
          </div>
          {showSearch && searchResults.length > 0 && (
            <div style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, background: "#1E2130", border: "1px solid #2D3748", borderRadius: 8, overflow: "hidden", zIndex: 100 }}>
              {searchResults.map((r, i) => (
                <div key={i} onClick={() => {
                  setSearchQuery("");
                  setShowSearch(false);
                  if (r.type === "cliente") { setCurrentView("cliente"); setSelectedId(r.id); }
                  if (r.type === "bike") { setCurrentView("bike"); setSelectedId(r.id); }
                  if (r.type === "os") { setShowOSDetail(os.find(o => o.id === r.id)); }
                }}
                  style={{ padding: "10px 14px", cursor: "pointer", display: "flex", alignItems: "center", gap: 10, borderBottom: i < searchResults.length - 1 ? "1px solid #2D3748" : "none" }}
                  onMouseEnter={e => e.currentTarget.style.background = "#252B3B"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 6px", borderRadius: 4, background: r.type === "os" ? "#6366F115" : r.type === "cliente" ? "#22C55E15" : "#3B82F615", color: r.type === "os" ? "#6366F1" : r.type === "cliente" ? "#22C55E" : "#3B82F6", textTransform: "uppercase" }}>{r.type}</span>
                  <div>
                    <div style={{ fontSize: 13, color: "#E2E8F0" }}>{r.label}</div>
                    {r.sub && <div style={{ fontSize: 11, color: "#8B92A5" }}>{r.sub}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
          <button onClick={() => setCurrentView("lembretes")} style={{ position: "relative", background: "transparent", border: "none", cursor: "pointer", padding: 6, borderRadius: 6, display: "flex", alignItems: "center" }}>
            <Icon name="bell" size={18} color={lembretesPendentes > 0 ? "#F59E0B" : "#8B92A5"} />
            {lembretesPendentes > 0 && <span style={{ position: "absolute", top: 2, right: 2, width: 8, height: 8, background: "#F59E0B", borderRadius: "50%", border: "2px solid #0F1117" }}></span>}
          </button>
          <button onClick={() => setShowNovaOS(true)} style={{ display: "flex", alignItems: "center", gap: 6, background: "#22C55E", color: "#0F1117", border: "none", borderRadius: 8, padding: "7px 14px", fontWeight: 700, fontSize: 13, cursor: "pointer", letterSpacing: "-0.3px" }}>
            <Icon name="plus" size={14} color="#0F1117" /> Nova OS
          </button>
        </div>
      </div>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* SIDEBAR */}
        <div style={{ width: 52, background: "#0F1117", borderRight: "1px solid #1E2130", display: "flex", flexDirection: "column", alignItems: "center", padding: "12px 0", gap: 4, flexShrink: 0 }}>
          {[
            { id: "dashboard", icon: "chart", label: "Dashboard" },
            { id: "kanban", icon: "kanban", label: "Kanban" },
            { id: "clientes", icon: "users", label: "Clientes" },
            { id: "bikes", icon: "bike", label: "Bikes" },
            { id: "lembretes", icon: "bell", label: "Lembretes" },
          ].map(item => (
            <button key={item.id} onClick={() => { setCurrentView(item.id); setSelectedId(null); }}
              title={item.label}
              style={{ width: 36, height: 36, borderRadius: 8, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", background: currentView === item.id || (item.id === "clientes" && currentView === "cliente") || (item.id === "bikes" && currentView === "bike") ? "#22C55E18" : "transparent", position: "relative" }}>
              <Icon name={item.icon} size={17} color={currentView === item.id || (item.id === "clientes" && currentView === "cliente") || (item.id === "bikes" && currentView === "bike") ? "#22C55E" : "#8B92A5"} />
              {item.id === "lembretes" && lembretesPendentes > 0 && <span style={{ position: "absolute", top: 5, right: 5, width: 6, height: 6, background: "#F59E0B", borderRadius: "50%" }}></span>}
            </button>
          ))}
        </div>

        {/* MAIN */}
        <div style={{ flex: 1, overflow: "hidden" }}>
          {currentView === "dashboard" && <Dashboard os={os} clientes={clientes} bikes={bikes} lembretes={lembretes} setCurrentView={setCurrentView} setShowOSDetail={setShowOSDetail} />}
          {currentView === "kanban" && <Kanban os={os} clientes={clientes} bikes={bikes} moveCard={moveCard} setShowOSDetail={setShowOSDetail} setShowNovaOS={setShowNovaOS} />}
          {currentView === "clientes" && <ClientesList clientes={clientes} os={os} setCurrentView={setCurrentView} setSelectedId={setSelectedId} />}
          {currentView === "cliente" && selectedId && <ClienteDetail clienteId={selectedId} clientes={clientes} bikes={bikes} os={os} setCurrentView={setCurrentView} setSelectedId={setSelectedId} setShowOSDetail={setShowOSDetail} setShowNovaOS={setShowNovaOS} />}
          {currentView === "bikes" && <BikesList bikes={bikes} clientes={clientes} os={os} setCurrentView={setCurrentView} setSelectedId={setSelectedId} />}
          {currentView === "bike" && selectedId && <BikeDetail bikeId={selectedId} bikes={bikes} clientes={clientes} os={os} setCurrentView={setCurrentView} setSelectedId={setSelectedId} setShowOSDetail={setShowOSDetail} />}
          {currentView === "lembretes" && <LembretesList lembretes={lembretes} clientes={clientes} bikes={bikes} os={os} setLembretes={setLembretes} setShowOSDetail={setShowOSDetail} />}
        </div>
      </div>

      {/* MODALS */}
      {showNovaOS && <NovaOSModal clientes={clientes} bikes={bikes} onClose={() => setShowNovaOS(false)} onCreate={(data) => { const novaOS = createOS(data); setShowNovaOS(false); setShowOSDetail(novaOS); setCurrentView("kanban"); }} />}
      {showOSDetail && <OSDetail os={showOSDetail} osAtual={os.find(o => o.id === showOSDetail.id) || showOSDetail} clientes={clientes} bikes={bikes} servicos={servicos} onClose={() => setShowOSDetail(null)} updateStatus={updateOSStatus} setOS={setOS} setCurrentView={setCurrentView} setSelectedId={setSelectedId} addServico={(s) => setServicos(prev => [...prev, s])} />}
    </div>
  );
}

// ===================== KANBAN =====================
function Kanban({ os, clientes, bikes, moveCard, setShowOSDetail, setShowNovaOS }) {
  const [dragging, setDragging] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  const handleDrop = (status) => {
    if (dragging !== null) {
      moveCard(dragging, status);
      setDragging(null);
      setDragOver(null);
    }
  };

  return (
    <div style={{ height: "100%", overflow: "auto", padding: "16px", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 700, color: "#fff", margin: 0, letterSpacing: "-0.5px" }}>Kanban de OS</h1>
          <p style={{ fontSize: 12, color: "#8B92A5", margin: "2px 0 0 0" }}>{os.filter(o => o.status !== "FINALIZADO").length} ordens em aberto</p>
        </div>
        <button onClick={() => setShowNovaOS(true)} style={{ display: "flex", alignItems: "center", gap: 6, background: "#22C55E18", color: "#22C55E", border: "1px solid #22C55E30", borderRadius: 8, padding: "7px 12px", fontWeight: 600, fontSize: 12, cursor: "pointer" }}>
          <Icon name="plus" size={13} color="#22C55E" /> Nova OS rápida
        </button>
      </div>
      <div style={{ display: "flex", gap: 12, flex: 1, overflowX: "auto", paddingBottom: 8 }}>
        {STATUS_ORDER.map(status => {
          const cfg = STATUS_CONFIG[status];
          const cards = os.filter(o => o.status === status);
          return (
            <div key={status}
              onDragOver={e => { e.preventDefault(); setDragOver(status); }}
              onDrop={() => handleDrop(status)}
              onDragLeave={() => setDragOver(null)}
              style={{ minWidth: 230, maxWidth: 230, background: dragOver === status ? "#1E2130" : "#12151E", borderRadius: 12, border: `1px solid ${dragOver === status ? cfg.color + "60" : "#1E2130"}`, display: "flex", flexDirection: "column", overflow: "hidden", transition: "border-color 0.15s" }}>
              {/* Column Header */}
              <div style={{ padding: "10px 12px 8px", borderBottom: "1px solid #1E2130" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: cfg.color, display: "inline-block" }}></span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "#C4CBD8", textTransform: "uppercase", letterSpacing: "0.5px" }}>{cfg.label}</span>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: cfg.color, background: cfg.bg, padding: "1px 7px", borderRadius: 20 }}>{cards.length}</span>
                </div>
              </div>
              {/* Cards */}
              <div style={{ flex: 1, overflowY: "auto", padding: "8px", display: "flex", flexDirection: "column", gap: 6 }}>
                {cards.map(o => {
                  const cliente = clientes.find(c => c.id === o.cliente_id);
                  const bike = bikes.find(b => b.id === o.bike_id);
                  return (
                    <div key={o.id}
                      draggable
                      onDragStart={() => setDragging(o.id)}
                      onDragEnd={() => { setDragging(null); setDragOver(null); }}
                      onClick={() => setShowOSDetail(o)}
                      style={{ background: "#1A1E2E", borderRadius: 8, border: `1px solid #252B3B`, cursor: "grab", transition: "all 0.1s", borderLeft: `3px solid ${cfg.color}`, opacity: dragging === o.id ? 0.5 : 1 }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = cfg.color + "80"; e.currentTarget.style.background = "#1E2340"; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = "#252B3B"; e.currentTarget.style.background = "#1A1E2E"; }}>
                      <div style={{ padding: "10px 10px 8px" }}>
                        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 4 }}>
                          <span style={{ fontSize: 10, color: "#8B92A5" }}>OS #{o.id}</span>
                          <Icon name="drag" size={12} color="#4A5568" />
                        </div>
                        <p style={{ margin: "4px 0 6px", fontSize: 12, fontWeight: 600, color: "#E2E8F0", lineHeight: 1.3 }}>{o.titulo_problema}</p>
                        <div style={{ display: "flex", flex: "column", gap: 2 }}>
                          <div style={{ fontSize: 11, color: "#A0AEC0", display: "flex", alignItems: "center", gap: 4 }}>
                            <Icon name="users" size={10} color="#8B92A5" />
                            <span style={{ fontWeight: 600, color: "#C4CBD8" }}>{cliente?.nome || "—"}</span>
                          </div>
                          {bike && <div style={{ fontSize: 11, color: "#8B92A5", display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
                            <Icon name="zap" size={10} color="#22C55E" />
                            {bike.marca} {bike.modelo}
                          </div>}
                        </div>
                        {o.valor_total && <div style={{ marginTop: 8, padding: "4px 8px", background: "#0F1117", borderRadius: 6, display: "inline-flex", alignItems: "center", gap: 4 }}>
                          <span style={{ fontSize: 12, fontWeight: 700, color: "#22C55E" }}>€ {o.valor_total}</span>
                        </div>}
                      </div>
                    </div>
                  );
                })}
                {cards.length === 0 && (
                  <div style={{ padding: "20px 8px", textAlign: "center", color: "#4A5568", fontSize: 11 }}>
                    Solte aqui para mover
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ===================== DASHBOARD =====================
function Dashboard({ os, clientes, bikes, lembretes, setCurrentView, setShowOSDetail }) {
  const abertas = os.filter(o => !["FINALIZADO"].includes(o.status)).length;
  const emReparo = os.filter(o => o.status === "EM_REPARO").length;
  const prontas = os.filter(o => o.status === "PRONTO").length;
  const finalizadasHoje = os.filter(o => o.data_finalizacao === today()).length;
  const faturamentoTotal = os.filter(o => o.status === "FINALIZADO" && o.valor_total).reduce((a, b) => a + (b.valor_total || 0), 0);
  const lembretesPend = lembretes.filter(l => l.status === "PENDENTE");

  const recentOS = [...os].sort((a, b) => new Date(b.data_abertura) - new Date(a.data_abertura)).slice(0, 5);

  return (
    <div style={{ height: "100%", overflowY: "auto", padding: 20 }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#fff", margin: 0, letterSpacing: "-0.5px" }}>Dashboard</h1>
        <p style={{ fontSize: 12, color: "#8B92A5", margin: "4px 0 0 0" }}>Visão geral da oficina</p>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 24 }}>
        {[
          { label: "OS Abertas", value: abertas, color: "#6366F1", icon: "kanban" },
          { label: "Em Reparo", value: emReparo, color: "#EC4899", icon: "edit" },
          { label: "Prontas", value: prontas, color: "#22C55E", icon: "check" },
          { label: "Finalizadas Hoje", value: finalizadasHoje, color: "#F59E0B", icon: "flag" },
          { label: "Clientes Ativos", value: clientes.length, color: "#3B82F6", icon: "users" },
        ].map((s, i) => (
          <div key={i} style={{ background: "#12151E", border: "1px solid #1E2130", borderRadius: 12, padding: "16px 16px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 11, color: "#8B92A5", fontWeight: 500 }}>{s.label}</span>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: s.color + "18", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name={s.icon} size={13} color={s.color} />
              </div>
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: s.color, letterSpacing: "-1px" }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Recent OS */}
        <div style={{ background: "#12151E", border: "1px solid #1E2130", borderRadius: 12, padding: 16 }}>
          <h3 style={{ margin: "0 0 12px", fontSize: 13, fontWeight: 700, color: "#fff" }}>Ordens Recentes</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {recentOS.map(o => {
              const c = clientes.find(x => x.id === o.cliente_id);
              const cfg = STATUS_CONFIG[o.status];
              return (
                <div key={o.id} onClick={() => setShowOSDetail(o)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 8, cursor: "pointer", background: "#0F1117" }}
                  onMouseEnter={e => e.currentTarget.style.background = "#1E2130"}
                  onMouseLeave={e => e.currentTarget.style.background = "#0F1117"}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: cfg.color, flexShrink: 0 }}></span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#E2E8F0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{o.titulo_problema}</div>
                    <div style={{ fontSize: 11, color: "#8B92A5" }}>{c?.nome} · {o.data_abertura}</div>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 600, color: cfg.color, background: cfg.bg, padding: "2px 7px", borderRadius: 20, flexShrink: 0 }}>{cfg.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Lembretes */}
        <div style={{ background: "#12151E", border: "1px solid #1E2130", borderRadius: 12, padding: 16 }}>
          <h3 style={{ margin: "0 0 12px", fontSize: 13, fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", gap: 6 }}>
            <Icon name="bell" size={14} color="#F59E0B" />
            Lembretes Pendentes
            <span style={{ marginLeft: "auto", fontSize: 11, fontWeight: 700, color: "#F59E0B", background: "#F59E0B15", padding: "1px 7px", borderRadius: 20 }}>{lembretesPend.length}</span>
          </h3>
          {lembretesPend.length === 0 && <div style={{ fontSize: 12, color: "#4A5568", textAlign: "center", padding: "20px 0" }}>Nenhum lembrete pendente</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {lembretesPend.slice(0, 5).map(l => {
              const c = clientes.find(x => x.id === l.cliente_id);
              return (
                <div key={l.id} style={{ padding: "8px 10px", borderRadius: 8, background: "#0F1117", borderLeft: "3px solid #F59E0B" }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#E2E8F0" }}>{l.descricao}</div>
                  <div style={{ fontSize: 11, color: "#8B92A5", display: "flex", gap: 8, marginTop: 2 }}>
                    <span>{c?.nome}</span><span>·</span><span>{l.data_lembrete}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ===================== CLIENTES LIST =====================
function ClientesList({ clientes, os, setCurrentView, setSelectedId }) {
  const [search, setSearch] = useState("");
  const filtered = clientes.filter(c => c.nome.toLowerCase().includes(search.toLowerCase()) || c.telefone.includes(search));

  return (
    <div style={{ height: "100%", overflowY: "auto", padding: 20 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 700, color: "#fff", margin: 0 }}>Clientes</h1>
          <p style={{ fontSize: 12, color: "#8B92A5", margin: "2px 0 0 0" }}>{clientes.length} clientes cadastrados</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", background: "#1E2130", borderRadius: 8, padding: "6px 12px", gap: 8, border: "1px solid #2D3748" }}>
          <Icon name="search" size={13} color="#8B92A5" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar..." style={{ background: "transparent", border: "none", outline: "none", color: "#E2E8F0", fontSize: 13, width: 160 }} />
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {filtered.map(c => {
          const osCount = os.filter(o => o.cliente_id === c.id).length;
          const origemColor = c.origem === "WhatsApp" ? "#22C55E" : c.origem === "Loja" ? "#3B82F6" : "#F59E0B";
          return (
            <div key={c.id} onClick={() => { setCurrentView("cliente"); setSelectedId(c.id); }}
              style={{ background: "#12151E", border: "1px solid #1E2130", borderRadius: 10, padding: "12px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 14 }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "#22C55E30"; e.currentTarget.style.background = "#151820"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "#1E2130"; e.currentTarget.style.background = "#12151E"; }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#22C55E18", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: "#22C55E" }}>{c.nome[0]}</span>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#E2E8F0" }}>{c.nome}</div>
                <div style={{ fontSize: 11, color: "#8B92A5", display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
                  <Icon name="phone" size={10} color="#8B92A5" />
                  {c.telefone}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 10, fontWeight: 600, color: origemColor, background: origemColor + "15", padding: "2px 8px", borderRadius: 20 }}>
                  {c.origem === "WhatsApp" && "📱 "}{c.origem}
                </span>
                <span style={{ fontSize: 11, color: "#8B92A5" }}>{osCount} OS</span>
                <Icon name="chevron_right" size={14} color="#4A5568" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ===================== CLIENTE DETAIL =====================
function ClienteDetail({ clienteId, clientes, bikes, os, setCurrentView, setSelectedId, setShowOSDetail, setShowNovaOS }) {
  const cliente = clientes.find(c => c.id === clienteId);
  const clienteBikes = bikes.filter(b => b.cliente_id === clienteId);
  const clienteOS = os.filter(o => o.cliente_id === clienteId).sort((a, b) => new Date(b.data_abertura) - new Date(a.data_abertura));
  if (!cliente) return null;

  return (
    <div style={{ height: "100%", overflowY: "auto", padding: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
        <button onClick={() => setCurrentView("clientes")} style={{ background: "transparent", border: "none", color: "#8B92A5", cursor: "pointer", fontSize: 12 }}>← Clientes</button>
        <span style={{ color: "#4A5568" }}>/</span>
        <span style={{ fontSize: 12, color: "#E2E8F0" }}>{cliente.nome}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1.5fr", gap: 16 }}>
        {/* Col 1: Dados */}
        <div style={{ background: "#12151E", border: "1px solid #1E2130", borderRadius: 12, padding: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#22C55E18", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: 18, fontWeight: 700, color: "#22C55E" }}>{cliente.nome[0]}</span>
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>{cliente.nome}</div>
              <div style={{ fontSize: 11, color: "#8B92A5" }}>{cliente.nacionalidade}</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              { icon: "phone", label: "Telefone", val: cliente.telefone },
              { icon: "flag", label: "Origem", val: cliente.origem },
              { icon: "clock", label: "Cliente desde", val: cliente.data_criacao },
            ].map((f, i) => (
              <div key={i}>
                <div style={{ fontSize: 10, color: "#4A5568", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 2 }}>{f.label}</div>
                <div style={{ fontSize: 13, color: "#E2E8F0", display: "flex", alignItems: "center", gap: 6 }}>
                  <Icon name={f.icon} size={11} color="#8B92A5" />{f.val || "—"}
                </div>
              </div>
            ))}
            {cliente.observacoes && <div style={{ padding: "8px 10px", background: "#0F1117", borderRadius: 6, fontSize: 12, color: "#A0AEC0", borderLeft: "2px solid #4A5568" }}>{cliente.observacoes}</div>}
          </div>
          <button onClick={() => { setShowNovaOS({ prefill_cliente: cliente }); }} style={{ marginTop: 16, width: "100%", background: "#22C55E", color: "#0F1117", border: "none", borderRadius: 8, padding: "9px", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>
            + Nova OS para {cliente.nome.split(" ")[0]}
          </button>
        </div>

        {/* Col 2: Bikes */}
        <div style={{ background: "#12151E", border: "1px solid #1E2130", borderRadius: 12, padding: 16 }}>
          <h3 style={{ margin: "0 0 12px", fontSize: 13, fontWeight: 700, color: "#fff" }}>Bikes ({clienteBikes.length})</h3>
          {clienteBikes.length === 0 && <div style={{ fontSize: 12, color: "#4A5568", textAlign: "center", padding: "20px 0" }}>Nenhuma bike cadastrada</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {clienteBikes.map(b => (
              <div key={b.id} onClick={() => { setCurrentView("bike"); setSelectedId(b.id); }}
                style={{ padding: "10px 12px", background: "#0F1117", borderRadius: 8, cursor: "pointer", borderLeft: "3px solid #22C55E" }}
                onMouseEnter={e => e.currentTarget.style.background = "#1E2130"}
                onMouseLeave={e => e.currentTarget.style.background = "#0F1117"}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                  <Icon name="zap" size={11} color="#22C55E" />
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#E2E8F0" }}>{b.marca} {b.modelo}</span>
                </div>
                <div style={{ fontSize: 11, color: "#8B92A5" }}>SN: {b.numero_serie || "—"}</div>
                <div style={{ fontSize: 11, color: "#8B92A5" }}>Cor: {b.cor || "—"}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Col 3: OS History */}
        <div style={{ background: "#12151E", border: "1px solid #1E2130", borderRadius: 12, padding: 16 }}>
          <h3 style={{ margin: "0 0 12px", fontSize: 13, fontWeight: 700, color: "#fff" }}>Histórico de OS ({clienteOS.length})</h3>
          {clienteOS.length === 0 && <div style={{ fontSize: 12, color: "#4A5568", textAlign: "center", padding: "20px 0" }}>Nenhuma OS registrada</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {clienteOS.map(o => {
              const cfg = STATUS_CONFIG[o.status];
              const bike = bikes.find(b => b.id === o.bike_id);
              return (
                <div key={o.id} onClick={() => setShowOSDetail(o)}
                  style={{ padding: "10px 12px", background: "#0F1117", borderRadius: 8, cursor: "pointer", borderLeft: `3px solid ${cfg.color}` }}
                  onMouseEnter={e => e.currentTarget.style.background = "#1E2130"}
                  onMouseLeave={e => e.currentTarget.style.background = "#0F1117"}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 3 }}>
                    <span style={{ fontSize: 10, color: "#8B92A5" }}>OS #{o.id} · {o.data_abertura}</span>
                    <span style={{ fontSize: 10, fontWeight: 600, color: cfg.color, background: cfg.bg, padding: "1px 7px", borderRadius: 20 }}>{cfg.label}</span>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#E2E8F0" }}>{o.titulo_problema}</div>
                  {bike && <div style={{ fontSize: 11, color: "#8B92A5", marginTop: 2 }}>{bike.marca} {bike.modelo}</div>}
                  {o.valor_total && <div style={{ fontSize: 12, fontWeight: 700, color: "#22C55E", marginTop: 4 }}>€ {o.valor_total}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ===================== BIKES LIST =====================
function BikesList({ bikes, clientes, os, setCurrentView, setSelectedId }) {
  const [search, setSearch] = useState("");
  const filtered = bikes.filter(b => b.modelo.toLowerCase().includes(search.toLowerCase()) || b.marca.toLowerCase().includes(search.toLowerCase()) || (b.numero_serie && b.numero_serie.toLowerCase().includes(search.toLowerCase())));

  return (
    <div style={{ height: "100%", overflowY: "auto", padding: 20 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 700, color: "#fff", margin: 0 }}>Bikes</h1>
          <p style={{ fontSize: 12, color: "#8B92A5", margin: "2px 0 0 0" }}>{bikes.length} bikes cadastradas</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", background: "#1E2130", borderRadius: 8, padding: "6px 12px", gap: 8, border: "1px solid #2D3748" }}>
          <Icon name="search" size={13} color="#8B92A5" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Modelo, marca, série..." style={{ background: "transparent", border: "none", outline: "none", color: "#E2E8F0", fontSize: 13, width: 160 }} />
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12 }}>
        {filtered.map(b => {
          const c = clientes.find(x => x.id === b.cliente_id);
          const osCount = os.filter(o => o.bike_id === b.id).length;
          return (
            <div key={b.id} onClick={() => { setCurrentView("bike"); setSelectedId(b.id); }}
              style={{ background: "#12151E", border: "1px solid #1E2130", borderRadius: 12, padding: 14, cursor: "pointer" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "#22C55E30"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "#1E2130"; }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: "#22C55E18", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon name="zap" size={14} color="#22C55E" />
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#fff" }}>{b.marca}</div>
                  <div style={{ fontSize: 11, color: "#8B92A5" }}>{b.modelo}</div>
                </div>
              </div>
              <div style={{ fontSize: 11, color: "#8B92A5", marginBottom: 4 }}>Dono: <span style={{ color: "#C4CBD8" }}>{c?.nome || "—"}</span></div>
              <div style={{ fontSize: 11, color: "#8B92A5", marginBottom: 8 }}>SN: <span style={{ color: "#C4CBD8" }}>{b.numero_serie || "—"}</span></div>
              <div style={{ display: "flex", gap: 6 }}>
                {b.cor && <span style={{ fontSize: 10, color: "#6366F1", background: "#6366F115", padding: "2px 7px", borderRadius: 20 }}>{b.cor}</span>}
                <span style={{ fontSize: 10, color: "#8B92A5", background: "#1E2130", padding: "2px 7px", borderRadius: 20 }}>{osCount} OS</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ===================== BIKE DETAIL =====================
function BikeDetail({ bikeId, bikes, clientes, os, setCurrentView, setSelectedId, setShowOSDetail }) {
  const bike = bikes.find(b => b.id === bikeId);
  const bikeOS = os.filter(o => o.bike_id === bikeId).sort((a, b) => new Date(b.data_abertura) - new Date(a.data_abertura));
  if (!bike) return null;
  const cliente = clientes.find(c => c.id === bike.cliente_id);

  return (
    <div style={{ height: "100%", overflowY: "auto", padding: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
        <button onClick={() => setCurrentView("bikes")} style={{ background: "transparent", border: "none", color: "#8B92A5", cursor: "pointer", fontSize: 12 }}>← Bikes</button>
        <span style={{ color: "#4A5568" }}>/</span>
        <span style={{ fontSize: 12, color: "#E2E8F0" }}>{bike.marca} {bike.modelo}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 16 }}>
        <div style={{ background: "#12151E", border: "1px solid #1E2130", borderRadius: 12, padding: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: "#22C55E18", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="zap" size={20} color="#22C55E" />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>{bike.marca}</div>
              <div style={{ fontSize: 12, color: "#8B92A5" }}>{bike.modelo}</div>
            </div>
          </div>
          {[
            { label: "Nº Série", val: bike.numero_serie },
            { label: "Cor", val: bike.cor },
            { label: "Data Compra", val: bike.data_compra },
          ].map((f, i) => (
            <div key={i} style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 10, color: "#4A5568", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 2 }}>{f.label}</div>
              <div style={{ fontSize: 13, color: "#E2E8F0" }}>{f.val || "—"}</div>
            </div>
          ))}
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 10, color: "#4A5568", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 2 }}>Proprietário</div>
            <div onClick={() => { setCurrentView("cliente"); setSelectedId(cliente?.id); }} style={{ fontSize: 13, color: "#22C55E", cursor: "pointer", fontWeight: 600 }}>{cliente?.nome || "—"}</div>
          </div>
          {bike.observacoes && <div style={{ padding: "8px 10px", background: "#0F1117", borderRadius: 6, fontSize: 12, color: "#A0AEC0", borderLeft: "2px solid #4A5568" }}>{bike.observacoes}</div>}
        </div>

        <div style={{ background: "#12151E", border: "1px solid #1E2130", borderRadius: 12, padding: 16 }}>
          <h3 style={{ margin: "0 0 12px", fontSize: 13, fontWeight: 700, color: "#fff" }}>Histórico de Manutenções ({bikeOS.length})</h3>
          {bikeOS.length === 0 && <div style={{ fontSize: 12, color: "#4A5568", textAlign: "center", padding: "30px 0" }}>Nenhuma manutenção registrada</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {bikeOS.map(o => {
              const cfg = STATUS_CONFIG[o.status];
              return (
                <div key={o.id} onClick={() => setShowOSDetail(o)}
                  style={{ padding: "12px 14px", background: "#0F1117", borderRadius: 8, cursor: "pointer", borderLeft: `3px solid ${cfg.color}` }}
                  onMouseEnter={e => e.currentTarget.style.background = "#1E2130"}
                  onMouseLeave={e => e.currentTarget.style.background = "#0F1117"}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 11, color: "#8B92A5" }}>OS #{o.id} · {o.data_abertura}</span>
                    <span style={{ fontSize: 10, fontWeight: 600, color: cfg.color, background: cfg.bg, padding: "2px 8px", borderRadius: 20 }}>{cfg.label}</span>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#E2E8F0" }}>{o.titulo_problema}</div>
                  {o.descricao_problema && <div style={{ fontSize: 11, color: "#8B92A5", marginTop: 3 }}>{o.descricao_problema}</div>}
                  {o.valor_total && <div style={{ fontSize: 13, fontWeight: 700, color: "#22C55E", marginTop: 6 }}>€ {o.valor_total}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ===================== LEMBRETES =====================
function LembretesList({ lembretes, clientes, bikes, os, setLembretes, setShowOSDetail }) {
  const sorted = [...lembretes].sort((a, b) => new Date(a.data_lembrete) - new Date(b.data_lembrete));
  return (
    <div style={{ height: "100%", overflowY: "auto", padding: 20 }}>
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ fontSize: 18, fontWeight: 700, color: "#fff", margin: 0 }}>Lembretes</h1>
        <p style={{ fontSize: 12, color: "#8B92A5", margin: "2px 0 0 0" }}>Internos — não enviados ao cliente</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {sorted.map(l => {
          const c = clientes.find(x => x.id === l.cliente_id);
          const b = bikes.find(x => x.id === l.bike_id);
          const oItem = l.os_id ? os.find(x => x.id === l.os_id) : null;
          const isPast = new Date(l.data_lembrete) < new Date();
          return (
            <div key={l.id} style={{ background: "#12151E", border: `1px solid ${l.status === "PENDENTE" ? (isPast ? "#EC489930" : "#F59E0B30") : "#1E2130"}`, borderRadius: 10, padding: "12px 16px", display: "flex", gap: 14, alignItems: "flex-start" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: l.status === "PENDENTE" ? (isPast ? "#EC4899" : "#F59E0B") : "#4A5568", flexShrink: 0, marginTop: 5 }}></div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: l.status === "CONCLUIDO" ? "#6B7280" : "#E2E8F0", marginBottom: 4 }}>{l.descricao}</div>
                <div style={{ fontSize: 11, color: "#8B92A5", display: "flex", gap: 10 }}>
                  {c && <span>👤 {c.nome}</span>}
                  {b && <span>⚡ {b.marca} {b.modelo}</span>}
                  <span style={{ color: isPast && l.status === "PENDENTE" ? "#EC4899" : "#8B92A5" }}>📅 {l.data_lembrete}</span>
                </div>
                {oItem && <div onClick={() => setShowOSDetail(oItem)} style={{ marginTop: 4, fontSize: 11, color: "#6366F1", cursor: "pointer" }}>→ OS #{oItem.id}: {oItem.titulo_problema}</div>}
              </div>
              {l.status === "PENDENTE" && (
                <button onClick={() => setLembretes(prev => prev.map(x => x.id === l.id ? { ...x, status: "CONCLUIDO" } : x))}
                  style={{ background: "#22C55E18", border: "1px solid #22C55E30", borderRadius: 6, color: "#22C55E", fontSize: 11, fontWeight: 600, padding: "5px 10px", cursor: "pointer", flexShrink: 0 }}>
                  ✓ Concluir
                </button>
              )}
            </div>
          );
        })}
        {sorted.length === 0 && <div style={{ textAlign: "center", color: "#4A5568", fontSize: 13, padding: "40px 0" }}>Nenhum lembrete registrado</div>}
      </div>
    </div>
  );
}

// ===================== NOVA OS MODAL =====================
function NovaOSModal({ clientes, bikes, onClose, onCreate }) {
  const [step, setStep] = useState(1);
  const [clienteSearch, setClienteSearch] = useState("");
  const [clienteSelecionado, setClienteSelecionado] = useState(null);
  const [bikeSelecionada, setBikeSelecionada] = useState(null);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [novoBikeMarca, setNovoBikeMarca] = useState("");
  const [novoBikeModelo, setNovoBikeModelo] = useState("");
  const [novoClienteTel, setNovoClienteTel] = useState("");
  const [isNewCliente, setIsNewCliente] = useState(false);
  const [isNewBike, setIsNewBike] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => { if (inputRef.current) inputRef.current.focus(); }, []);

  const clientesFiltrados = clienteSearch.length > 0
    ? clientes.filter(c => c.nome.toLowerCase().includes(clienteSearch.toLowerCase()) || c.telefone.includes(clienteSearch))
    : [];

  const bikesDoCliente = clienteSelecionado ? bikes.filter(b => b.cliente_id === clienteSelecionado.id) : [];

  const handleSubmit = () => {
    if (!titulo) return;
    onCreate({
      cliente_id: isNewCliente ? null : clienteSelecionado?.id,
      bike_id: isNewBike ? null : bikeSelecionada?.id,
      nome_cliente: isNewCliente ? clienteSearch : undefined,
      telefone: isNewCliente ? novoClienteTel : undefined,
      nova_bike_marca: isNewBike ? novoBikeMarca : undefined,
      nova_bike_modelo: isNewBike ? novoBikeModelo : undefined,
      titulo_problema: titulo,
      descricao_problema: descricao,
      valor_total: valor ? parseFloat(valor) : null,
    });
  };

  const canProceed = titulo.length > 2 && (clienteSelecionado || isNewCliente);

  return (
    <div style={{ position: "fixed", inset: 0, background: "#00000080", zIndex: 200, display: "flex", alignItems: "flex-start", justifyContent: "flex-end" }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()}
        style={{ width: 400, height: "100%", background: "#0F1117", borderLeft: "1px solid #1E2130", display: "flex", flexDirection: "column", animation: "slideIn 0.2s ease" }}>
        <style>{`@keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }`}</style>

        {/* Header */}
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #1E2130", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 24, height: 24, background: "#22C55E", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name="zap" size={12} color="#0F1117" />
              </div>
              <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#fff" }}>Nova Ordem de Serviço</h2>
            </div>
            <p style={{ margin: "2px 0 0 20px", fontSize: 11, color: "#8B92A5" }}>Criação rápida — menos de 10 segundos</p>
          </div>
          <button onClick={onClose} style={{ background: "transparent", border: "none", cursor: "pointer", padding: 4 }}>
            <Icon name="x" size={18} color="#8B92A5" />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Problema (FIRST for speed) */}
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: "#8B92A5", textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>⚡ Problema (obrigatório)</label>
            <input ref={inputRef} value={titulo} onChange={e => setTitulo(e.target.value)}
              placeholder="Ex: Bateria não carrega, motor travado..."
              style={{ width: "100%", background: "#1E2130", border: `1px solid ${titulo ? "#22C55E50" : "#2D3748"}`, borderRadius: 8, padding: "10px 12px", color: "#fff", fontSize: 13, outline: "none", boxSizing: "border-box" }}
              onFocus={e => e.target.style.borderColor = "#22C55E80"}
              onBlur={e => e.target.style.borderColor = titulo ? "#22C55E50" : "#2D3748"}
            />
            <textarea value={descricao} onChange={e => setDescricao(e.target.value)}
              placeholder="Descrição adicional (opcional)..."
              rows={2}
              style={{ width: "100%", background: "#1E2130", border: "1px solid #2D3748", borderRadius: 8, padding: "8px 12px", color: "#E2E8F0", fontSize: 12, outline: "none", resize: "none", marginTop: 6, boxSizing: "border-box", fontFamily: "inherit" }}
            />
          </div>

          {/* Cliente */}
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: "#8B92A5", textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>👤 Cliente</label>
            {clienteSelecionado ? (
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: "#22C55E12", border: "1px solid #22C55E40", borderRadius: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#22C55E30", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#22C55E" }}>{clienteSelecionado.nome[0]}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#fff" }}>{clienteSelecionado.nome}</div>
                  <div style={{ fontSize: 11, color: "#8B92A5" }}>{clienteSelecionado.telefone}</div>
                </div>
                <button onClick={() => { setClienteSelecionado(null); setBikeSelecionada(null); setIsNewCliente(false); setClienteSearch(""); }}
                  style={{ background: "transparent", border: "none", cursor: "pointer" }}>
                  <Icon name="x" size={14} color="#8B92A5" />
                </button>
              </div>
            ) : (
              <div style={{ position: "relative" }}>
                <input value={clienteSearch} onChange={e => { setClienteSearch(e.target.value); setIsNewCliente(false); }}
                  placeholder="Nome ou telefone do cliente..."
                  style={{ width: "100%", background: "#1E2130", border: "1px solid #2D3748", borderRadius: 8, padding: "10px 12px", color: "#fff", fontSize: 13, outline: "none", boxSizing: "border-box" }}
                />
                {clienteSearch.length > 0 && (
                  <div style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, background: "#1A1E2E", border: "1px solid #2D3748", borderRadius: 8, overflow: "hidden", zIndex: 10, boxShadow: "0 8px 24px #00000050" }}>
                    {clientesFiltrados.map(c => (
                      <div key={c.id} onClick={() => { setClienteSelecionado(c); setClienteSearch(c.nome); setIsNewCliente(false); }}
                        style={{ padding: "10px 14px", cursor: "pointer", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid #252B3B" }}
                        onMouseEnter={e => e.currentTarget.style.background = "#252B3B"}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                        <div style={{ width: 24, height: 24, borderRadius: "50%", background: "#22C55E18", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <span style={{ fontSize: 11, fontWeight: 700, color: "#22C55E" }}>{c.nome[0]}</span>
                        </div>
                        <div>
                          <div style={{ fontSize: 13, color: "#E2E8F0", fontWeight: 600 }}>{c.nome}</div>
                          <div style={{ fontSize: 11, color: "#8B92A5" }}>{c.telefone}</div>
                        </div>
                      </div>
                    ))}
                    <div onClick={() => { setIsNewCliente(true); setClienteSelecionado(null); }}
                      style={{ padding: "10px 14px", cursor: "pointer", color: "#22C55E", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}
                      onMouseEnter={e => e.currentTarget.style.background = "#252B3B"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <Icon name="plus" size={13} color="#22C55E" /> Criar novo: "{clienteSearch}"
                    </div>
                  </div>
                )}
              </div>
            )}
            {isNewCliente && (
              <div style={{ marginTop: 8, padding: "10px 12px", background: "#1E2130", borderRadius: 8, border: "1px solid #22C55E30" }}>
                <div style={{ fontSize: 11, color: "#22C55E", fontWeight: 600, marginBottom: 8 }}>✨ Novo cliente: {clienteSearch}</div>
                <input value={novoClienteTel} onChange={e => setNovoClienteTel(e.target.value)}
                  placeholder="+31 6..."
                  style={{ width: "100%", background: "#0F1117", border: "1px solid #2D3748", borderRadius: 6, padding: "8px 10px", color: "#fff", fontSize: 12, outline: "none", boxSizing: "border-box" }}
                />
              </div>
            )}
          </div>

          {/* Bike */}
          {(clienteSelecionado || isNewCliente) && (
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#8B92A5", textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>⚡ Bike</label>
              {bikeSelecionada ? (
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: "#3B82F612", border: "1px solid #3B82F640", borderRadius: 8 }}>
                  <Icon name="zap" size={16} color="#22C55E" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#fff" }}>{bikeSelecionada.marca} {bikeSelecionada.modelo}</div>
                    <div style={{ fontSize: 11, color: "#8B92A5" }}>SN: {bikeSelecionada.numero_serie || "—"}</div>
                  </div>
                  <button onClick={() => { setBikeSelecionada(null); setIsNewBike(false); }} style={{ background: "transparent", border: "none", cursor: "pointer" }}>
                    <Icon name="x" size={14} color="#8B92A5" />
                  </button>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {bikesDoCliente.map(b => (
                    <div key={b.id} onClick={() => { setBikeSelecionada(b); setIsNewBike(false); }}
                      style={{ padding: "8px 12px", background: "#1E2130", border: "1px solid #2D3748", borderRadius: 8, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = "#22C55E50"}
                      onMouseLeave={e => e.currentTarget.style.borderColor = "#2D3748"}>
                      <Icon name="zap" size={13} color="#22C55E" />
                      <span style={{ fontSize: 12, color: "#E2E8F0", fontWeight: 600 }}>{b.marca} {b.modelo}</span>
                    </div>
                  ))}
                  <div onClick={() => setIsNewBike(!isNewBike)}
                    style={{ padding: "8px 12px", background: "transparent", border: `1px dashed ${isNewBike ? "#22C55E" : "#2D3748"}`, borderRadius: 8, cursor: "pointer", color: "#22C55E", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
                    <Icon name="plus" size={13} color="#22C55E" /> Nova bike
                  </div>
                  {isNewBike && (
                    <div style={{ padding: "10px 12px", background: "#1E2130", borderRadius: 8, border: "1px solid #22C55E30", display: "flex", gap: 8 }}>
                      <input value={novoBikeMarca} onChange={e => setNovoBikeMarca(e.target.value)} placeholder="Marca (ex: Gazelle)"
                        style={{ flex: 1, background: "#0F1117", border: "1px solid #2D3748", borderRadius: 6, padding: "7px 10px", color: "#fff", fontSize: 12, outline: "none" }} />
                      <input value={novoBikeModelo} onChange={e => setNovoBikeModelo(e.target.value)} placeholder="Modelo"
                        style={{ flex: 1, background: "#0F1117", border: "1px solid #2D3748", borderRadius: 6, padding: "7px 10px", color: "#fff", fontSize: 12, outline: "none" }} />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Valor */}
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: "#8B92A5", textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>€ Valor (opcional)</label>
            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#8B92A5", fontSize: 13 }}>€</span>
              <input value={valor} onChange={e => setValor(e.target.value)} type="number" placeholder="0,00"
                style={{ width: "100%", background: "#1E2130", border: "1px solid #2D3748", borderRadius: 8, padding: "10px 12px 10px 28px", color: "#fff", fontSize: 13, outline: "none", boxSizing: "border-box" }} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: "16px 20px", borderTop: "1px solid #1E2130", display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, background: "transparent", border: "1px solid #2D3748", borderRadius: 8, padding: "10px", color: "#8B92A5", fontSize: 13, cursor: "pointer", fontWeight: 600 }}>
            Cancelar
          </button>
          <button onClick={handleSubmit} disabled={!canProceed}
            style={{ flex: 2, background: canProceed ? "#22C55E" : "#1E2130", border: "none", borderRadius: 8, padding: "10px", color: canProceed ? "#0F1117" : "#4A5568", fontSize: 13, fontWeight: 700, cursor: canProceed ? "pointer" : "not-allowed", letterSpacing: "-0.3px", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, transition: "all 0.15s" }}>
            <Icon name="zap" size={14} color={canProceed ? "#0F1117" : "#4A5568"} />
            Criar OS e abrir no Kanban
          </button>
        </div>
      </div>
    </div>
  );
}

// ===================== OS DETAIL MODAL =====================
function OSDetail({ os, osAtual, clientes, bikes, servicos, onClose, updateStatus, setOS, setCurrentView, setSelectedId, addServico }) {
  const [editValor, setEditValor] = useState(false);
  const [novoValor, setNovoValor] = useState(osAtual.valor_total || "");
  const [editObs, setEditObs] = useState(false);
  const [novaObs, setNovaObs] = useState(osAtual.observacoes || "");
  const [showAddServico, setShowAddServico] = useState(false);
  const [novoServico, setNovoServico] = useState({ descricao: "", pecas_utilizadas: "", valor: "" });

  const cliente = clientes.find(c => c.id === osAtual.cliente_id);
  const bike = bikes.find(b => b.id === osAtual.bike_id);
  const osServicos = servicos.filter(s => s.os_id === osAtual.id);
  const cfg = STATUS_CONFIG[osAtual.status];

  const currentIdx = STATUS_ORDER.indexOf(osAtual.status);
  const nextStatus = currentIdx < STATUS_ORDER.length - 1 ? STATUS_ORDER[currentIdx + 1] : null;

  return (
    <div style={{ position: "fixed", inset: 0, background: "#00000080", zIndex: 200, display: "flex", alignItems: "flex-start", justifyContent: "flex-end" }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()}
        style={{ width: 480, height: "100%", background: "#0F1117", borderLeft: "1px solid #1E2130", display: "flex", flexDirection: "column", overflowY: "auto" }}>

        {/* Header */}
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #1E2130", position: "sticky", top: 0, background: "#0F1117", zIndex: 10 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 11, color: "#8B92A5" }}>OS #{osAtual.id}</span>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: cfg.color }}></span>
                <span style={{ fontSize: 11, fontWeight: 700, color: cfg.color }}>{cfg.label}</span>
              </div>
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#fff", letterSpacing: "-0.5px" }}>{osAtual.titulo_problema}</h2>
            </div>
            <button onClick={onClose} style={{ background: "transparent", border: "none", cursor: "pointer", padding: 4, marginLeft: 8 }}>
              <Icon name="x" size={18} color="#8B92A5" />
            </button>
          </div>
        </div>

        <div style={{ flex: 1, padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Progress bar */}
          <div>
            <div style={{ display: "flex", gap: 3, marginBottom: 8 }}>
              {STATUS_ORDER.map((s, i) => {
                const sCfg = STATUS_CONFIG[s];
                const active = i <= currentIdx;
                return (
                  <div key={s} onClick={() => updateStatus(osAtual.id, s)}
                    title={sCfg.label}
                    style={{ flex: 1, height: 5, borderRadius: 3, background: active ? sCfg.color : "#1E2130", cursor: "pointer", transition: "background 0.2s" }} />
                );
              })}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              {STATUS_ORDER.map((s, i) => {
                const sCfg = STATUS_CONFIG[s];
                const active = i <= currentIdx;
                return <span key={s} style={{ fontSize: 9, color: active ? sCfg.color : "#4A5568", fontWeight: active ? 700 : 400 }}>{sCfg.label}</span>;
              })}
            </div>
          </div>

          {/* Cliente + Bike */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div style={{ background: "#12151E", border: "1px solid #1E2130", borderRadius: 8, padding: "10px 12px", cursor: "pointer" }}
              onClick={() => { onClose(); setCurrentView("cliente"); setSelectedId(cliente?.id); }}>
              <div style={{ fontSize: 10, color: "#4A5568", marginBottom: 4, textTransform: "uppercase" }}>Cliente</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#22C55E" }}>{cliente?.nome || "—"}</div>
              <div style={{ fontSize: 11, color: "#8B92A5", display: "flex", alignItems: "center", gap: 4, marginTop: 3 }}>
                <Icon name="phone" size={10} color="#8B92A5" />{cliente?.telefone}
              </div>
            </div>
            <div style={{ background: "#12151E", border: "1px solid #1E2130", borderRadius: 8, padding: "10px 12px", cursor: "pointer" }}
              onClick={() => { onClose(); setCurrentView("bike"); setSelectedId(bike?.id); }}>
              <div style={{ fontSize: 10, color: "#4A5568", marginBottom: 4, textTransform: "uppercase" }}>Bike</div>
              {bike ? <>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#E2E8F0", display: "flex", alignItems: "center", gap: 4 }}>
                  <Icon name="zap" size={11} color="#22C55E" />{bike.marca} {bike.modelo}
                </div>
                <div style={{ fontSize: 11, color: "#8B92A5", marginTop: 3 }}>{bike.cor}</div>
              </> : <div style={{ fontSize: 12, color: "#4A5568" }}>Não vinculada</div>}
            </div>
          </div>

          {/* Datas */}
          <div style={{ display: "flex", gap: 8 }}>
            {[
              { label: "Abertura", val: osAtual.data_abertura },
              { label: "Início", val: osAtual.data_inicio },
              { label: "Finalização", val: osAtual.data_finalizacao },
            ].map((d, i) => (
              <div key={i} style={{ flex: 1, background: "#12151E", border: "1px solid #1E2130", borderRadius: 8, padding: "8px 10px" }}>
                <div style={{ fontSize: 10, color: "#4A5568", textTransform: "uppercase", marginBottom: 3 }}>{d.label}</div>
                <div style={{ fontSize: 12, color: d.val ? "#E2E8F0" : "#4A5568" }}>{d.val || "—"}</div>
              </div>
            ))}
          </div>

          {/* Valor */}
          <div style={{ background: "#12151E", border: "1px solid #1E2130", borderRadius: 8, padding: "12px 14px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 11, color: "#8B92A5", fontWeight: 600, textTransform: "uppercase" }}>Valor Total</span>
              <button onClick={() => setEditValor(!editValor)} style={{ background: "transparent", border: "none", cursor: "pointer" }}>
                <Icon name="edit" size={13} color="#8B92A5" />
              </button>
            </div>
            {editValor ? (
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <input value={novoValor} onChange={e => setNovoValor(e.target.value)} type="number"
                  style={{ flex: 1, background: "#0F1117", border: "1px solid #22C55E50", borderRadius: 6, padding: "6px 10px", color: "#fff", fontSize: 14, outline: "none" }} />
                <button onClick={() => {
                  setOS(prev => prev.map(o => o.id === osAtual.id ? { ...o, valor_total: parseFloat(novoValor) || null } : o));
                  setEditValor(false);
                }} style={{ background: "#22C55E", border: "none", borderRadius: 6, padding: "6px 14px", color: "#0F1117", fontWeight: 700, cursor: "pointer", fontSize: 12 }}>Salvar</button>
              </div>
            ) : (
              <div style={{ fontSize: 24, fontWeight: 800, color: osAtual.valor_total ? "#22C55E" : "#4A5568", letterSpacing: "-0.5px", marginTop: 4 }}>
                {formatCurrency(osAtual.valor_total)}
              </div>
            )}
          </div>

          {/* Descrição */}
          {osAtual.descricao_problema && (
            <div style={{ background: "#12151E", border: "1px solid #1E2130", borderRadius: 8, padding: "12px 14px" }}>
              <div style={{ fontSize: 10, color: "#4A5568", textTransform: "uppercase", marginBottom: 6 }}>Descrição</div>
              <p style={{ margin: 0, fontSize: 13, color: "#C4CBD8", lineHeight: 1.5 }}>{osAtual.descricao_problema}</p>
            </div>
          )}

          {/* Observações */}
          <div style={{ background: "#12151E", border: "1px solid #1E2130", borderRadius: 8, padding: "12px 14px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 10, color: "#4A5568", textTransform: "uppercase" }}>Observações internas</span>
              <button onClick={() => setEditObs(!editObs)} style={{ background: "transparent", border: "none", cursor: "pointer" }}>
                <Icon name="edit" size={13} color="#8B92A5" />
              </button>
            </div>
            {editObs ? (
              <div>
                <textarea value={novaObs} onChange={e => setNovaObs(e.target.value)} rows={3}
                  style={{ width: "100%", background: "#0F1117", border: "1px solid #2D3748", borderRadius: 6, padding: "8px 10px", color: "#fff", fontSize: 12, outline: "none", resize: "none", boxSizing: "border-box", fontFamily: "inherit" }} />
                <button onClick={() => {
                  setOS(prev => prev.map(o => o.id === osAtual.id ? { ...o, observacoes: novaObs } : o));
                  setEditObs(false);
                }} style={{ marginTop: 6, background: "#22C55E", border: "none", borderRadius: 6, padding: "6px 14px", color: "#0F1117", fontWeight: 700, cursor: "pointer", fontSize: 12 }}>Salvar</button>
              </div>
            ) : (
              <p style={{ margin: 0, fontSize: 12, color: osAtual.observacoes ? "#C4CBD8" : "#4A5568" }}>{osAtual.observacoes || "Clique em editar para adicionar observações..."}</p>
            )}
          </div>

          {/* Serviços */}
          <div style={{ background: "#12151E", border: "1px solid #1E2130", borderRadius: 8, padding: "12px 14px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: "#fff" }}>Serviços Executados</span>
              <button onClick={() => setShowAddServico(!showAddServico)}
                style={{ background: "#22C55E18", border: "1px solid #22C55E30", borderRadius: 6, color: "#22C55E", fontSize: 11, fontWeight: 600, padding: "4px 10px", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                <Icon name="plus" size={11} color="#22C55E" /> Adicionar
              </button>
            </div>
            {showAddServico && (
              <div style={{ padding: "10px", background: "#0F1117", borderRadius: 8, marginBottom: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                <input value={novoServico.descricao} onChange={e => setNovoServico(p => ({ ...p, descricao: e.target.value }))} placeholder="Descrição do serviço"
                  style={{ background: "#1E2130", border: "1px solid #2D3748", borderRadius: 6, padding: "7px 10px", color: "#fff", fontSize: 12, outline: "none" }} />
                <input value={novoServico.pecas_utilizadas} onChange={e => setNovoServico(p => ({ ...p, pecas_utilizadas: e.target.value }))} placeholder="Peças utilizadas"
                  style={{ background: "#1E2130", border: "1px solid #2D3748", borderRadius: 6, padding: "7px 10px", color: "#fff", fontSize: 12, outline: "none" }} />
                <div style={{ display: "flex", gap: 8 }}>
                  <input value={novoServico.valor} onChange={e => setNovoServico(p => ({ ...p, valor: e.target.value }))} type="number" placeholder="Valor €"
                    style={{ flex: 1, background: "#1E2130", border: "1px solid #2D3748", borderRadius: 6, padding: "7px 10px", color: "#fff", fontSize: 12, outline: "none" }} />
                  <button onClick={() => {
                    if (!novoServico.descricao) return;
                    addServico({ id: Date.now(), os_id: osAtual.id, ...novoServico, valor: parseFloat(novoServico.valor) || 0, data: today() });
                    setNovoServico({ descricao: "", pecas_utilizadas: "", valor: "" });
                    setShowAddServico(false);
                  }} style={{ background: "#22C55E", border: "none", borderRadius: 6, padding: "7px 14px", color: "#0F1117", fontWeight: 700, cursor: "pointer", fontSize: 12 }}>Salvar</button>
                </div>
              </div>
            )}
            {osServicos.length === 0 && !showAddServico && <div style={{ fontSize: 12, color: "#4A5568", textAlign: "center", padding: "10px 0" }}>Nenhum serviço registrado</div>}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {osServicos.map((s, i) => (
                <div key={i} style={{ padding: "8px 10px", background: "#0F1117", borderRadius: 6, display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#E2E8F0" }}>{s.descricao}</div>
                    {s.pecas_utilizadas && <div style={{ fontSize: 11, color: "#8B92A5", marginTop: 2 }}>Peças: {s.pecas_utilizadas}</div>}
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#22C55E", flexShrink: 0 }}>€ {s.valor}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Action Footer */}
        <div style={{ padding: "14px 20px", borderTop: "1px solid #1E2130", background: "#0F1117", display: "flex", gap: 8 }}>
          {nextStatus && nextStatus !== "FINALIZADO" && (
            <button onClick={() => updateStatus(osAtual.id, nextStatus)}
              style={{ flex: 1, background: STATUS_CONFIG[nextStatus].color + "20", border: `1px solid ${STATUS_CONFIG[nextStatus].color}50`, borderRadius: 8, padding: "10px", color: STATUS_CONFIG[nextStatus].color, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
              → {STATUS_CONFIG[nextStatus].label}
            </button>
          )}
          {nextStatus === "FINALIZADO" && (
            <button onClick={() => updateStatus(osAtual.id, "FINALIZADO")}
              style={{ flex: 1, background: "#22C55E", border: "none", borderRadius: 8, padding: "10px", color: "#0F1117", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <Icon name="check" size={14} color="#0F1117" /> Finalizar OS
            </button>
          )}
          {osAtual.status === "FINALIZADO" && (
            <div style={{ flex: 1, background: "#22C55E18", border: "1px solid #22C55E30", borderRadius: 8, padding: "10px", color: "#22C55E", fontSize: 12, fontWeight: 700, textAlign: "center" }}>
              ✓ OS Finalizada — Lembrete em 6 meses criado
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
