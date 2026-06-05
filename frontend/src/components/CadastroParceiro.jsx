import { useState } from "react";

const RAMOS = [
  "Alimentação","Comércio Varejista","Construção Civil",
  "Educação","Logística e Transporte","Saúde",
  "Serviços Gerais","Tecnologia","Outro",
];

function formatCnpj(v) {
  const d = v.replace(/\D/g, "").slice(0, 14);
  return d.replace(/^(\d{2})(\d)/, "$1.$2")
          .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
          .replace(/\.(\d{3})(\d)/, ".$1/$2")
          .replace(/(\d{4})(\d)/, "$1-$2");
}
function formatTel(v) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  return d.length <= 10
    ? d.replace(/^(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3")
    : d.replace(/^(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3");
}
function validarCnpj(c) {
  const d = c.replace(/\D/g, "");
  if (d.length !== 14 || /^(\d)\1+$/.test(d)) return false;
  const s = (w) => w.reduce((a, p, i) => a + +d[i] * p, 0);
  const g = (r) => (r % 11 < 2 ? 0 : 11 - (r % 11));
  return +d[12] === g(s([5,4,3,2,9,8,7,6,5,4,3,2]) % 11) &&
         +d[13] === g(s([6,5,4,3,2,9,8,7,6,5,4,3,2]) % 11);
}

const EMPTY = { razaoSocial:"", cnpj:"", ramoAtividade:"", endereco:"", telefone:"", email:"" };

const s = {
  page: {
    minHeight: "100vh",
    background: "#f0f2f5",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "center",
    padding: "2.5rem 1rem",
    fontFamily: "'Segoe UI', system-ui, sans-serif",
  },
  container: {
    background: "#fff",
    borderRadius: 12,
    boxShadow: "0 2px 16px rgba(0,0,0,0.10)",
    padding: "2rem 2.25rem",
    width: "100%",
    maxWidth: 620,
  },
  header: { marginBottom: "1.75rem" },
  badge: {
    display: "inline-flex", alignItems: "center", gap: 6,
    background: "#e8f0fe", color: "#1a56db",
    fontSize: 12, fontWeight: 600, padding: "3px 10px",
    borderRadius: 99, marginBottom: 10, letterSpacing: ".03em",
  },
  title: { fontSize: 22, fontWeight: 700, color: "#111", margin: "0 0 4px" },
  subtitle: { fontSize: 13, color: "#6b7280", margin: 0 },
  card: {
    border: "1px solid #e5e7eb", borderRadius: 10,
    padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1.25rem",
  },
  row2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" },
  fieldWrap: { display: "flex", flexDirection: "column" },
  label: { fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 5 },
  input: (err) => ({
    padding: "10px 13px", fontSize: 14, borderRadius: 8,
    border: err ? "1.5px solid #ef4444" : "1px solid #d1d5db",
    background: "#fff", color: "#111", outline: "none",
    transition: "border-color .15s",
    width: "100%", boxSizing: "border-box",
  }),
  errMsg: { fontSize: 12, color: "#ef4444", marginTop: 4 },
  footer: { marginTop: "1.25rem", display: "flex", justifyContent: "flex-end" },
  btn: (loading) => ({
    display: "inline-flex", alignItems: "center", gap: 7,
    padding: "10px 22px", fontSize: 14, fontWeight: 600,
    background: loading ? "#93c5fd" : "#1a56db",
    color: "#fff", border: "none", borderRadius: 8,
    cursor: loading ? "not-allowed" : "pointer",
    transition: "background .15s",
  }),
  toast: (warn) => ({
    display: "flex", alignItems: "center", gap: 9,
    padding: "11px 15px", borderRadius: 8, marginBottom: "1.25rem",
    fontSize: 14, fontWeight: 500,
    background: warn ? "#fef2f2" : "#f0fdf4",
    border: `1px solid ${warn ? "#fca5a5" : "#86efac"}`,
    color: warn ? "#dc2626" : "#16a34a",
  }),
  listTitle: {
    fontSize: 12, fontWeight: 700, color: "#9ca3af",
    letterSpacing: ".07em", textTransform: "uppercase",
    marginBottom: 10, marginTop: "2rem",
  },
  item: {
    display: "flex", alignItems: "center", gap: 12,
    padding: "10px 14px", background: "#f9fafb",
    borderRadius: 8, fontSize: 13, marginBottom: 6,
    border: "1px solid #e5e7eb",
  },
  dot: {
    width: 8, height: 8, borderRadius: "50%",
    background: "#22c55e", flexShrink: 0,
  },
  activeBadge: {
    fontSize: 11, fontWeight: 600, padding: "2px 9px", borderRadius: 99,
    background: "#dcfce7", color: "#15803d", marginLeft: "auto",
  },
};

export default function CadastroParceiro() {
  const [form, setForm] = useState(EMPTY);
  const [erros, setErros] = useState({});
  const [toast, setToast] = useState(null);
  const [parceiros, setParceiros] = useState([]);
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    let { name, value } = e.target;
    if (name === "cnpj") value = formatCnpj(value);
    if (name === "telefone") value = formatTel(value);
    setForm(f => ({ ...f, [name]: value }));
    if (erros[name]) setErros(e => ({ ...e, [name]: null }));
    if (toast) setToast(null);
  }

  function validar() {
    const e = {};
    if (!form.razaoSocial.trim()) e.razaoSocial = "Razão Social é obrigatória";
    if (!form.cnpj.trim()) e.cnpj = "CNPJ é obrigatório";
    else if (!validarCnpj(form.cnpj)) e.cnpj = "CNPJ inválido (dígito verificador)";
    if (!form.ramoAtividade) e.ramoAtividade = "Selecione o ramo de atividade";
    if (!form.endereco.trim()) e.endereco = "Endereço é obrigatório";
    if (!form.telefone.trim()) e.telefone = "Telefone é obrigatório";
    if (!form.email.trim()) e.email = "E-mail é obrigatório";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "E-mail inválido";
    return e;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errosVal = validar();
    if (Object.keys(errosVal).length) { setErros(errosVal); return; }
    const dig = form.cnpj.replace(/\D/g, "");
    if (parceiros.some(p => p.cnpj === dig)) {
      setErros({ cnpj: "CNPJ já cadastrado no sistema" });
      setToast({ warn: true, msg: "FA01 – CNPJ duplicado. Cadastro bloqueado." });
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setParceiros(prev => [...prev, { ...form, cnpj: dig }]);
      setForm(EMPTY);
      setErros({});
      setToast({ warn: false, msg: "Empresa cadastrada com sucesso!" });
      setLoading(false);
    }, 700);
  }

  return (
    <div style={s.page}>
      <div style={s.container}>
        <div style={s.header}>
          <div style={s.badge}>🏢 RF01</div>
          <h1 style={s.title}>Cadastro de empresa parceira</h1>
          <p style={s.subtitle}>Todos os campos são obrigatórios · Terra da Esperança</p>
        </div>

        {toast && (
          <div style={s.toast(toast.warn)}>
            <span>{toast.warn ? "⚠️" : "✅"}</span>
            {toast.msg}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div style={s.card}>
            <div style={s.fieldWrap}>
              <label style={s.label}>Razão Social</label>
              <input name="razaoSocial" value={form.razaoSocial} onChange={handleChange}
                placeholder="Ex: Empresa Exemplo Ltda." style={s.input(erros.razaoSocial)} />
              {erros.razaoSocial && <p style={s.errMsg}>{erros.razaoSocial}</p>}
            </div>

            <div style={s.row2}>
              <div style={s.fieldWrap}>
                <label style={s.label}>CNPJ</label>
                <input name="cnpj" value={form.cnpj} onChange={handleChange}
                  placeholder="00.000.000/0000-00" maxLength={18} style={s.input(erros.cnpj)} />
                {erros.cnpj && <p style={s.errMsg}>{erros.cnpj}</p>}
              </div>
              <div style={s.fieldWrap}>
                <label style={s.label}>Ramo de atividade</label>
                <select name="ramoAtividade" value={form.ramoAtividade} onChange={handleChange}
                  style={{ ...s.input(erros.ramoAtividade), cursor: "pointer" }}>
                  <option value="">Selecione…</option>
                  {RAMOS.map(r => <option key={r}>{r}</option>)}
                </select>
                {erros.ramoAtividade && <p style={s.errMsg}>{erros.ramoAtividade}</p>}
              </div>
            </div>

            <div style={s.fieldWrap}>
              <label style={s.label}>Endereço</label>
              <input name="endereco" value={form.endereco} onChange={handleChange}
                placeholder="Rua, número, bairro, cidade – UF" style={s.input(erros.endereco)} />
              {erros.endereco && <p style={s.errMsg}>{erros.endereco}</p>}
            </div>

            <div style={s.row2}>
              <div style={s.fieldWrap}>
                <label style={s.label}>Telefone</label>
                <input name="telefone" value={form.telefone} onChange={handleChange}
                  placeholder="(11) 99999-9999" maxLength={15} style={s.input(erros.telefone)} />
                {erros.telefone && <p style={s.errMsg}>{erros.telefone}</p>}
              </div>
              <div style={s.fieldWrap}>
                <label style={s.label}>E-mail</label>
                <input name="email" type="email" value={form.email} onChange={handleChange}
                  placeholder="contato@empresa.com" style={s.input(erros.email)} />
                {erros.email && <p style={s.errMsg}>{erros.email}</p>}
              </div>
            </div>
          </div>

          <div style={s.footer}>
            <button type="submit" style={s.btn(loading)} disabled={loading}>
              {loading ? "⏳ Salvando…" : "💾 Salvar empresa"}
            </button>
          </div>
        </form>

        {parceiros.length > 0 && (
          <>
            <p style={s.listTitle}>Empresas cadastradas nesta sessão</p>
            {parceiros.map((p, i) => (
              <div key={i} style={s.item}>
                <div style={s.dot} />
                <div style={{ flex: 1 }}>
                  <span style={{ fontWeight: 600, color: "#111" }}>{p.razaoSocial}</span>
                  <span style={{ color: "#6b7280", marginLeft: 8, fontSize: 12 }}>{p.ramoAtividade}</span>
                </div>
                <span style={s.activeBadge}>ativa</span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
