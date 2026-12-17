import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import n2words from "n2words";
import {
  Plus,
  Trash2,
  Printer,
  Eye,
  EyeOff,
  Pencil,
  ImagePlus,
  Bold,
  Italic,
  Columns2,
  Rows2,
  Download,
} from "lucide-react";
import "./App.css";

const CURRENCIES = {
  "€": {
    label: "EUR (€)",
    one: "euro",
    many: "euros",
    sub: "centime",
    subMany: "centimes",
  },
  $: {
    label: "USD ($)",
    one: "dollar",
    many: "dollars",
    sub: "cent",
    subMany: "cents",
  },
  "£": { label: "GBP (£)", one: "livre sterling", many: "livres sterling" },
  Ar: { label: "MGA (Ar)", one: "ariary", many: "ariary" },
};
const PALETTE = [
  "#0e6b5c",
  "#1d4ed8",
  "#7c3aed",
  "#b42318",
  "#c2410c",
  "#1b2437",
];
// Texte lisible (blanc ou encre) selon la luminosité de la couleur choisie
const textOn = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 >
    150
    ? "#1b2437"
    : "#fff";
};
const PAYMENT_MODES = [
  "Virement bancaire",
  "Taptap Send",
  "PayPal",
  "Payoneer",
  "Autre",
];

const PRESETS = {
  Note: "",
  "Coordonnées bancaires": "Banque :\nIBAN / RIB :",
  "Mentions légales": "",
};

const num = (v) => parseFloat(String(v).replace(",", ".")) || 0;
const money = (n, cur) =>
  `${new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)} ${cur}`;

function amountInWords(amount, cur) {
  const c = CURRENCIES[cur] ?? { one: cur, many: cur };
  const cents = Math.round(amount * 100);
  const whole = Math.floor(cents / 100);
  const rest = cents % 100;
  let s = `${n2words(whole, { lang: "fr" })} ${whole > 1 ? c.many : c.one}`;
  if (rest && c.sub)
    s += ` et ${n2words(rest, { lang: "fr" })} ${rest > 1 ? c.subMany : c.sub}`;
  return s.toUpperCase();
}

const newItem = () => ({
  id: crypto.randomUUID(),
  ref: "",
  designation: "",
  unit: "",
  qty: "1",
  price: "",
});

const INITIAL = {
  logo: "",
  currency: "€",
  color: PALETTE[0],
  totalStyle: "solid",
  font: "sans",
  size: "normal",
  tableStyle: "line",
  margin: "16",
  blocks: [],
  fmt: { "seller.name": { bold: true }, "client.name": { bold: true } },
  number: `${format(new Date(), "ddMMyy")}-001`,
  date: format(new Date(), "yyyy-MM-dd"),
  seller: {
    name: "",
    address: "",
    city: "",
    email: "",
    tel: "",
    nif: "",
    stat: "",
  },
  client: {
    name: "",
    contact: "",
    address: "",
    city: "",
    email: "",
    tel: "",
    siren: "",
  },
  items: [newItem()],
  vat: "0",
  delay: "30 jours",
  penalty: "3 fois le taux légal",
  mode: PAYMENT_MODES[0],
  customMode: "",
};

function useStored(key, init) {
  const [value, setValue] = useState(() => {
    try {
      return { ...init, ...JSON.parse(localStorage.getItem(key)) };
    } catch {
      return init;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* stockage indisponible : on ignore */
    }
  }, [key, value]);
  return [value, setValue];
}

const FmtContext = createContext({ fmt: {}, toggle: () => {} });

function FmtBar({ fid, layout }) {
  const { fmt, toggle } = useContext(FmtContext);
  const f = fmt[fid] || {};
  const btn = (key, label, icon) => (
    <button
      title={label}
      aria-label={label}
      aria-pressed={!!f[key]}
      onClick={() => toggle(fid, key)}
    >
      {icon}
    </button>
  );
  return (
    <span className='fmt no-print' onMouseDown={(e) => e.preventDefault()}>
      {btn("bold", "Gras", <Bold size={13} />)}
      {btn("italic", "Italique", <Italic size={13} />)}
      {layout &&
        btn(
          "col",
          f.col
            ? "Libellé à côté de la valeur"
            : "Libellé au-dessus de la valeur",
          f.col ? <Rows2 size={13} /> : <Columns2 size={13} />,
        )}
      {btn(
        "hidden",
        "Masquer sur la facture",
        f.hidden ? <EyeOff size={13} /> : <Eye size={13} />,
      )}
    </span>
  );
}

function Field({ value, onChange, className = "", fid, layout, ...props }) {
  const { fmt } = useContext(FmtContext);
  const f = (fid && fmt[fid]) || {};
  const input = (
    <input
      className={`fld ${className} ${f.bold ? "b" : ""} ${f.italic ? "i" : ""}`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      {...props}
    />
  );
  if (!fid) return input;
  return (
    <span className={`fw ${f.hidden ? "off" : ""}`}>
      {input}
      <FmtBar fid={fid} layout={layout} />
    </span>
  );
}

// Ligne « libellé + valeur » : le libellé disparaît avec sa valeur (masquée ou vide)
function Row({ label, fid, value, children }) {
  const { fmt } = useContext(FmtContext);
  const off = fmt[fid]?.hidden;
  const empty = value !== undefined && String(value).trim() === "";
  return (
    <div
      className={`lrow ${fmt[fid]?.col ? "v" : ""} ${off ? "off" : ""} ${empty ? "empty" : ""}`}
    >
      <span className='lbl'>{label}</span>
      {children}
    </div>
  );
}

function Party({ id, title, data, onChange, fields }) {
  return (
    <section className='party'>
      <h3>{title}</h3>
      {fields.map(([key, placeholder]) => (
        <Field
          key={key}
          fid={`${id}.${key}`}
          value={data[key]}
          onChange={(v) => onChange(key, v)}
          placeholder={placeholder}
        />
      ))}
    </section>
  );
}

export default function App() {
  const [inv, setInv] = useStored("sg-facture", INITIAL);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const cur = inv.currency || "€";

  const up = (k, v) => setInv((s) => ({ ...s, [k]: v }));
  const upIn = (group) => (k, v) =>
    setInv((s) => ({ ...s, [group]: { ...s[group], [k]: v } }));
  const upItem = (id, k, v) =>
    setInv((s) => ({
      ...s,
      items: s.items.map((it) => (it.id === id ? { ...it, [k]: v } : it)),
    }));

  const toggle = (fid, k) =>
    setInv((s) => ({
      ...s,
      fmt: { ...s.fmt, [fid]: { ...s.fmt[fid], [k]: !s.fmt[fid]?.[k] } },
    }));

  const modeValue = inv.mode === "Autre" ? inv.customMode : inv.mode;
  const payOn = [
    ["delay", inv.delay],
    ["penalty", inv.penalty],
    ["mode", modeValue],
  ].some(([k, v]) => v.trim() && !inv.fmt[k]?.hidden);
  const addBlock = (title) =>
    setInv((s) => ({
      ...s,
      blocks: [
        ...s.blocks,
        { id: crypto.randomUUID(), title, text: PRESETS[title] },
      ],
    }));
  const upBlock = (id, k, v) =>
    setInv((s) => ({
      ...s,
      blocks: s.blocks.map((b) => (b.id === id ? { ...b, [k]: v } : b)),
    }));
  const delBlock = (id) =>
    setInv((s) => ({ ...s, blocks: s.blocks.filter((b) => b.id !== id) }));

  const opt = (label, k, options) => (
    <label className='tb-opt'>
      {label}
      <select value={inv[k]} onChange={(e) => up(k, e.target.value)}>
        {options.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );

  const { subtotal, vatAmount, total } = useMemo(() => {
    const subtotal = inv.items.reduce(
      (a, it) => a + num(it.qty) * num(it.price),
      0,
    );
    const vatAmount = (subtotal * num(inv.vat)) / 100;
    return { subtotal, vatAmount, total: subtotal + vatAmount };
  }, [inv.items, inv.vat]);

  const downloadPdf = async () => {
    setBusy(true);
    try {
      const [{ pdf }, { default: InvoicePdf }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("./InvoicePdf"),
      ]);
      const blob = await pdf(
        <InvoicePdf
          inv={inv}
          totals={{ subtotal, vatAmount, total }}
          words={amountInWords(total, cur)}
          money={(n) => money(n, cur)}
          accent={inv.color}
          onAccent={textOn(inv.color)}
        />,
      ).toBlob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `Facture-${inv.number || "sans-numero"}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (e) {
      console.error(e);
      alert("Impossible de générer le PDF.");
    } finally {
      setBusy(false);
    }
  };

  const onLogo = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => up("logo", reader.result);
    reader.readAsDataURL(file);
  };

  return (
    <FmtContext.Provider value={{ fmt: inv.fmt, toggle }}>
      <div
        className={preview ? "app is-preview" : "app"}
        data-font={inv.font}
        data-size={inv.size}
        data-table={inv.tableStyle}
        style={{
          "--accent": inv.color,
          "--on-accent": textOn(inv.color),
          "--pad": `${inv.margin}mm`,
        }}
      >
        <header className='toolbar'>
          <strong>SG’ Facture</strong>
          <div className='toolbar-actions'>
            <div className='tb-field'>
              Couleur
              <div className='swatches'>
                {PALETTE.map((c) => (
                  <button
                    key={c}
                    className={`swatch ${inv.color === c ? "on" : ""}`}
                    style={{ "--c": c }}
                    aria-label={`Couleur ${c}`}
                    onClick={() => up("color", c)}
                  />
                ))}
                <input
                  type='color'
                  value={inv.color}
                  onChange={(e) => up("color", e.target.value)}
                  aria-label='Couleur personnalisée'
                />
              </div>
            </div>
            <label className='tb-field'>
              Devise
              <select
                value={inv.currency}
                onChange={(e) => up("currency", e.target.value)}
              >
                {Object.entries(CURRENCIES).map(([k, c]) => (
                  <option key={k} value={k}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <details className='tb-menu'>
              <summary>Style</summary>
              <div className='tb-panel'>
                {opt("Police", "font", [
                  ["sans", "Sans-serif"],
                  ["serif", "Serif"],
                  ["mono", "Machine"],
                ])}
                {opt("Taille du texte", "size", [
                  ["small", "Petite"],
                  ["normal", "Normale"],
                  ["large", "Grande"],
                ])}
                {opt("En-tête du tableau", "tableStyle", [
                  ["line", "Filet"],
                  ["fill", "Rempli"],
                ])}
                {opt("Modèle du total", "totalStyle", [
                  ["solid", "Bloc plein"],
                  ["outline", "Encadré"],
                  ["line", "Filet"],
                ])}
                {opt("Marges", "margin", [
                  ["10", "Étroites"],
                  ["16", "Normales"],
                  ["22", "Larges"],
                ])}
              </div>
            </details>
            <button className='ghost' onClick={() => setPreview(!preview)}>
              {preview ? <Pencil size={15} /> : <Eye size={15} />}{" "}
              {preview ? "Modifier" : "Aperçu"}
            </button>
            <button onClick={downloadPdf} disabled={busy}>
              <Download size={15} /> {busy ? "Génération…" : "Télécharger PDF"}
            </button>
            <button className='ghost' onClick={() => window.print()}>
              <Printer size={15} /> Imprimer / PDF
            </button>
          </div>
        </header>

        <main className='sheet'>
          <div className='head'>
            <div className='brand'>
              {inv.logo ? (
                <img src={inv.logo} alt='Logo' className='logo' />
              ) : (
                <label className='logo-drop no-print'>
                  <ImagePlus size={20} /> Ajouter un logo
                  <input
                    type='file'
                    accept='image/*'
                    hidden
                    onChange={(e) => onLogo(e.target.files[0])}
                  />
                </label>
              )}
              {inv.logo && (
                <button
                  className='link no-print'
                  onClick={() => up("logo", "")}
                >
                  Retirer le logo
                </button>
              )}
            </div>
            <div className='doc'>
              <h1>Facture</h1>
              <div className='meta-list'>
                <Row label='Numéro' fid='number' value={inv.number}>
                  <Field
                    value={inv.number}
                    onChange={(v) => up("number", v)}
                    placeholder='N° de facture'
                    fid='number'
                    layout
                  />
                </Row>
                <Row label='Date d’émission' fid='date'>
                  <span className={`fw ${inv.fmt.date?.hidden ? "off" : ""}`}>
                    <input
                      type='date'
                      className='fld'
                      value={inv.date}
                      onChange={(e) => up("date", e.target.value)}
                    />
                    <FmtBar fid='date' layout />
                  </span>
                </Row>
              </div>
            </div>
          </div>

          <div className='parties'>
            <Party
              id='seller'
              title='Émetteur'
              data={inv.seller}
              onChange={upIn("seller")}
              fields={[
                ["name", "Nom de l’entreprise"],
                ["address", "Adresse"],
                ["city", "Code postal, ville"],
                ["email", "Email"],
                ["tel", "Téléphone"],
                ["nif", "NIF"],
                ["stat", "STAT"],
              ]}
            />
            <Party
              id='client'
              title='Facturé à'
              data={inv.client}
              onChange={upIn("client")}
              fields={[
                ["name", "Nom du client"],
                ["contact", "Contact"],
                ["address", "Adresse"],
                ["city", "Code postal, ville"],
                ["email", "Email"],
                ["tel", "Téléphone"],
                ["siren", "SIREN / SIRET"],
              ]}
            />
          </div>

          <table className='items'>
            <thead>
              <tr>
                <th className='c-ref'>Réf.</th>
                <th>Désignation</th>
                <th className='c-unit'>Unité</th>
                <th className='c-qty num'>Qté</th>
                <th className='c-price num'>Prix unitaire</th>
                <th className='c-total num'>Total HT</th>
                <th className='c-act no-print' />
              </tr>
            </thead>
            <tbody>
              {inv.items.map((it) => (
                <tr key={it.id}>
                  <td>
                    <Field
                      value={it.ref}
                      onChange={(v) => upItem(it.id, "ref", v)}
                      placeholder='Réf.'
                    />
                  </td>
                  <td>
                    <textarea
                      className='fld'
                      rows={1}
                      value={it.designation}
                      placeholder='Description'
                      onChange={(e) =>
                        upItem(it.id, "designation", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <Field
                      value={it.unit}
                      onChange={(v) => upItem(it.id, "unit", v)}
                      placeholder='Unité'
                    />
                  </td>
                  <td>
                    <Field
                      className='num'
                      type='number'
                      min='0'
                      step='any'
                      value={it.qty}
                      onChange={(v) => upItem(it.id, "qty", v)}
                    />
                  </td>
                  <td>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <Field
                        className='num'
                        type='number'
                        min='0'
                        step='any'
                        value={it.price}
                        onChange={(v) => upItem(it.id, "price", v)}
                        placeholder='0.00'
                      />
                      <span>{inv.currency}</span>
                    </div>
                  </td>
                  <td className='num'>
                    {money(num(it.qty) * num(it.price), cur)}
                  </td>
                  <td className='c-act no-print'>
                    <button
                      className='icon'
                      aria-label='Supprimer la ligne'
                      onClick={() =>
                        setInv((s) => ({
                          ...s,
                          items: s.items.filter((x) => x.id !== it.id),
                        }))
                      }
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
              {inv.items.length === 0 && (
                <tr className='no-print'>
                  <td colSpan={7} className='empty'>
                    Aucune ligne. Ajoutez votre premier article.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <button
            className='add no-print'
            onClick={() =>
              setInv((s) => ({ ...s, items: [...s.items, newItem()] }))
            }
          >
            <Plus size={15} /> Ajouter une ligne
          </button>
          <div className='bottom'>
            <div className='totals' data-style={inv.totalStyle}>
              <div className='row'>
                <span>Sous-total HT</span>
                <span>{money(subtotal, cur)}</span>
              </div>
              <div className='row'>
                <span>
                  TVA
                  <span className='vat'>
                    <Field
                      className='num'
                      type='number'
                      min='0'
                      step='any'
                      value={inv.vat}
                      onChange={(v) => up("vat", v)}
                    />{" "}
                    %
                  </span>
                </span>
                <span>
                  {num(inv.vat) ? money(vatAmount, cur) : "Non applicable"}
                </span>
              </div>
              <div className='row grand'>
                <span>Total{num(inv.vat) ? " TTC" : ""}</span>
                <strong>{money(total, cur)}</strong>
              </div>
            </div>
          </div>
          <p className='words'>
            Arrêtée la présente facture à la somme de{" "}
            <strong>&quot;{amountInWords(total, cur)}&quot;</strong>.
          </p>
          <section className={`payment ${payOn ? "" : "empty"}`}>
            <h3>Conditions de paiement</h3>
            <div className='pay-list'>
              <Row label='Délai de paiement' fid='delay' value={inv.delay}>
                <Field
                  value={inv.delay}
                  onChange={(v) => up("delay", v)}
                  placeholder='30 jours'
                  fid='delay'
                  layout
                />
              </Row>
              <Row label='Pénalité de retard' fid='penalty' value={inv.penalty}>
                <Field
                  value={inv.penalty}
                  onChange={(v) => up("penalty", v)}
                  placeholder='3 fois le taux légal'
                  fid='penalty'
                  layout
                />
              </Row>
              <Row label='Mode de paiement' fid='mode' value={modeValue}>
                <div>
                  <span className={`fw ${inv.fmt.mode?.hidden ? "off" : ""}`}>
                    <select
                      className='fld'
                      value={inv.mode}
                      onChange={(e) => up("mode", e.target.value)}
                    >
                      {PAYMENT_MODES.map((m) => (
                        <option key={m}>{m}</option>
                      ))}
                    </select>
                    <FmtBar fid='mode' layout />
                  </span>
                  {inv.mode === "Autre" && (
                    <Field
                      value={inv.customMode}
                      onChange={(v) => up("customMode", v)}
                      placeholder='Précisez le mode'
                    />
                  )}
                </div>
              </Row>
            </div>
          </section>

          {inv.blocks.map((b) => (
            <section
              key={b.id}
              className={`block ${b.text.trim() ? "" : "empty"}`}
            >
              <div className='block-head'>
                <Field
                  className='b-title'
                  value={b.title}
                  onChange={(v) => upBlock(b.id, "title", v)}
                  placeholder='Titre du bloc'
                />
                <button
                  className='icon no-print'
                  aria-label='Supprimer le bloc'
                  onClick={() => delBlock(b.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <textarea
                className='fld'
                rows={2}
                value={b.text}
                placeholder='Texte à afficher sur la facture…'
                onChange={(e) => upBlock(b.id, "text", e.target.value)}
              />
            </section>
          ))}
          <div className='add-blocks no-print'>
            {Object.keys(PRESETS).map((t) => (
              <button key={t} className='add' onClick={() => addBlock(t)}>
                <Plus size={15} /> {t}
              </button>
            ))}
          </div>
        </main>
      </div>
    </FmtContext.Provider>
  );
}
