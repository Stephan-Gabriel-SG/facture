import { Document, Page, View, Text, Image } from "@react-pdf/renderer";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const FONT = { sans: "Helvetica", serif: "Times-Roman", mono: "Courier" };
const SIZE = { small: 8.5, normal: 9.5, large: 10.5 };
const MM = 2.835;
const INK = "#1b2437",
  MUTED = "#667085",
  LINE = "#d9dde5";
const clean = (s) => String(s).replace(/[\u202f\u00a0]/g, " ");
const num = (v) => parseFloat(String(v).replace(",", ".")) || 0;

const SELLER = ["name", "address", "city", "email", "tel", "nif", "stat"];
const CLIENT = ["name", "contact", "address", "city", "email", "tel", "siren"];
const COLS = [
  ["ref", "Réf.", 12],
  ["designation", "Désignation", 0],
  ["unit", "Unité", 9],
  ["qty", "Qté", 9, 1],
  ["price", "Prix unitaire", 16, 1],
  ["tot", "Total HT", 17, 1],
];

export default function InvoicePdf({
  inv,
  totals,
  words,
  money,
  accent,
  onAccent,
}) {
  const fs = SIZE[inv.size] ?? 9.5;
  const m = (id) => inv.fmt[id] || {};
  const st = (id) => [
    m(id).bold && { fontWeight: "bold" },
    m(id).italic && { fontStyle: "italic" },
  ];
  const ok = (id, v) => !!String(v ?? "").trim() && !m(id).hidden;
  const mon = (n) => clean(money(n));
  const d = new Date(inv.date);
  const dateTxt = isNaN(d) ? "" : format(d, "d-MM-yyyy", { locale: fr });
  const mode = inv.mode === "Autre" ? inv.customMode : inv.mode;

  const h3 = {
    fontSize: fs - 1,
    fontWeight: "bold",
    color: MUTED,
    paddingBottom: 4,
    marginBottom: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: LINE,
  };

  const row = (label, fid, value, right) => {
    if (!ok(fid, value)) return null;
    const col = m(fid).col;
    return (
      <View
        key={fid}
        style={{
          flexDirection: col ? "column" : "row",
          marginBottom: 3,
          justifyContent: right ? "flex-end" : "flex-start",
          alignItems: col ? (right ? "flex-end" : "flex-start") : "center",
        }}
      >
        <Text
          style={{
            color: MUTED,
            width: col || right ? undefined : 120,
            marginRight: col || !right ? 0 : 8,
            fontSize: col ? fs - 1 : fs,
          }}
        >
          {label}
        </Text>
        <Text style={st(fid)}>{value}</Text>
      </View>
    );
  };

  const party = (id, title, keys) => (
    <View style={{ flex: 1 }}>
      <Text style={h3}>{title}</Text>
      {keys.map(
        (k) =>
          ok(`${id}.${k}`, inv[id][k]) && (
            <Text key={k} style={[{ marginBottom: 1.5 }, ...st(`${id}.${k}`)]}>
              {inv[id][k]}
            </Text>
          ),
      )}
    </View>
  );

  const fill = inv.tableStyle === "fill";
  const cell = (w, right) => ({
    width: w ? `${w}%` : undefined,
    flex: w ? undefined : 1,
    paddingHorizontal: 4,
    textAlign: right ? "right" : "left",
  });
  const items = inv.items.filter(
    (it) => it.designation || it.ref || num(it.price),
  );

  const G = inv.totalStyle;
  const grand =
    G === "solid"
      ? { backgroundColor: accent, borderRadius: 4 }
      : G === "outline"
        ? { borderWidth: 1.5, borderColor: accent, borderRadius: 4 }
        : {
            borderTopWidth: 1.5,
            borderTopColor: accent,
            borderBottomWidth: 0.5,
            borderBottomColor: LINE,
          };
  const gLabel = G === "solid" ? onAccent : INK;
  const gValue = G === "solid" ? onAccent : accent;

  const payRows = [
    row("Délai de paiement", "delay", inv.delay),
    row("Pénalité de retard", "penalty", inv.penalty),
    row("Mode de paiement", "mode", mode),
  ];
  const blocks = inv.blocks.filter((b) => b.text.trim());

  return (
    <Document title={`Facture ${inv.number}`}>
      <Page
        size='A4'
        style={{
          padding: num(inv.margin) * MM,
          fontFamily: FONT[inv.font] ?? "Helvetica",
          fontSize: fs,
          color: INK,
          lineHeight: 1.35,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <View>
            {inv.logo ? (
              <Image
                src={inv.logo}
                style={{ maxWidth: 130, maxHeight: 70, objectFit: "contain" }}
              />
            ) : null}
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ fontSize: 26, fontWeight: "bold", color: accent }}>
              Facture
            </Text>
            <View
              style={{
                marginTop: 20,
                paddingVertical: 8,
                paddingHorizontal: 12,
                backgroundColor: "#f3f6f6",
                alignItems: "flex-end",
              }}
            >
              {row("Numéro", "number", inv.number, true)}
              {row("Date d’émission", "date", dateTxt, true)}
            </View>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row",
            gap: 28,
            marginTop: 28,
            marginBottom: 24,
          }}
        >
          {party("seller", "Émetteur", SELLER)}
          {party("client", "Facturé à", CLIENT)}
        </View>

        <View
          style={{
            flexDirection: "row",
            paddingVertical: 6,
            ...(fill
              ? { backgroundColor: accent }
              : { borderBottomWidth: 1.5, borderBottomColor: accent }),
          }}
        >
          {COLS.map(([k, t, w, r]) => (
            <Text
              key={k}
              style={{
                ...cell(w, r),
                fontWeight: "bold",
                fontSize: fs - 1,
                color: fill ? onAccent : MUTED,
              }}
            >
              {t}
            </Text>
          ))}
        </View>
        {items.map((it) => (
          <View
            key={it.id}
            wrap={false}
            style={{
              flexDirection: "row",
              paddingVertical: 5,
              borderBottomWidth: 0.5,
              borderBottomColor: LINE,
            }}
          >
            <Text style={cell(12)}>{it.ref}</Text>
            <Text style={cell(0)}>{it.designation}</Text>
            <Text style={cell(9)}>{it.unit}</Text>
            <Text style={cell(9, 1)}>{num(it.qty)}</Text>
            <Text style={cell(16, 1)}>
              {`${clean(num(it.price).toFixed(2).replace(".", ","))} ${inv.currency || "€"}`}
            </Text>
            <Text style={cell(17, 1)}>{mon(num(it.qty) * num(it.price))}</Text>
          </View>
        ))}

        <View
          wrap={false}
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginTop: 20,
          }}
        >
          <Text style={{ width: "52%", color: MUTED }}>
            Arrêtée la présente facture à la somme de{" "}
            <Text style={{ color: INK, fontWeight: "bold" }}>{words}</Text>.
          </Text>
          <View style={{ width: 210 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginBottom: 6,
              }}
            >
              <Text>Sous-total HT</Text>
              <Text>{mon(totals.subtotal)}</Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginBottom: 6,
              }}
            >
              <Text>TVA{num(inv.vat) ? ` (${num(inv.vat)} %)` : ""}</Text>
              <Text>
                {num(inv.vat) ? mon(totals.vatAmount) : "Non applicable"}
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 4,
                paddingVertical: 10,
                paddingHorizontal: G === "line" ? 0 : 12,
                ...grand,
              }}
            >
              <Text
                style={{ fontSize: fs + 3, fontWeight: "bold", color: gLabel }}
              >
                Total{num(inv.vat) ? " TTC" : ""}
              </Text>
              <Text
                style={{ fontSize: fs + 3, fontWeight: "bold", color: gValue }}
              >
                {mon(totals.total)}
              </Text>
            </View>
          </View>
        </View>

        {payRows.some(Boolean) && (
          <View wrap={false} style={{ marginTop: 28, width: "60%" }}>
            <Text style={h3}>Conditions de paiement</Text>
            {payRows}
          </View>
        )}
        {blocks.map((b) => (
          <View key={b.id} wrap={false} style={{ marginTop: 22 }}>
            {b.title ? <Text style={h3}>{b.title}</Text> : null}
            <Text>{b.text}</Text>
          </View>
        ))}
      </Page>
    </Document>
  );
}
