import { useEffect, useState } from "react";
import "./App.css";
import styled from "styled-components";
import ModalTableBill from "./components/TableModal";
import n2words from "n2words";
import {
  Bold,
  Columns2,
  Eye,
  EyeOff,
  Italic,
  Rows2,
  Trash2,
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
const BillContainer = styled.div`
  position: relative;
  width: 100vw;
  padding-top: 20px;
  padding-bottom: 50px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 30px;
`;
const HorizontalBlock = styled.div`
  display: flex;
  flex-direction: row;
  width: 80%;
  gap: 10px;
  justify-content: space-between;
`;
const VerticalBlock = styled.div`
  display: flex;
  flex-direction: column;
`;
const Logo = styled.img`
  width: 150px;
  height: 100px;
  object-fit: contain;
`;
const Title = styled.h2`
  font-size: 2.2rem;
  padding-block: 20px;
`;
const Label = styled.label`
  font-size: 1rem;
  font-style: ${({ $italic }) => ($italic ? "italic" : "normal")};
  font-weight: ${({ $bold }) => ($bold ? "700" : "400")};
`;
const Input = styled.input`
  font-size: 1rem;
  padding: 8px;
  font-style: ${({ $italic }) => ($italic ? "italic" : "normal")};
  font-weight: ${({ $bold }) => ($bold ? "700" : "400")};
`;
const EditedInputContainer = styled.div`
  padding-block-start: 8px;
  display: flex;
  flex-direction: ${({ $direction }) => ($direction ? "row" : "column")};
  align-items: ${({ $direction }) => ($direction ? "center" : "")};
  gap: 10px;
  .see-result & {
    align-items: normal;
  }
`;
function EditedInput({
  label = "",
  initValue = "",
  placeholder = "",
  inputType = "text",
  bold = false,
  italic = false,
}) {
  const [value, setValue] = useState(initValue);
  const [isBold, setIsBold] = useState(bold);
  const [isItalic, setIsItalic] = useState(italic);
  const [dispositionColumn, setDispositionColumn] = useState(false);
  const [visibleOnPrint, setVisibleOnPrint] = useState(true);

  return (
    <div className={!visibleOnPrint ? "hidden-on-print" : ""}>
      <HorizontalBlock style={{ maxWidth: "150px" }}>
        <button className='btn-opt' onClick={() => setIsBold(!isBold)}>
          <Bold size={12} />
        </button>
        <button className='btn-opt' onClick={() => setIsItalic(!isItalic)}>
          <Italic size={12} />
        </button>
        <button
          className='btn-opt'
          onClick={() => setDispositionColumn(!dispositionColumn)}
        >
          {dispositionColumn ? <Rows2 size={12} /> : <Columns2 size={12} />}
        </button>
        <button
          className='btn-opt'
          onClick={() => setVisibleOnPrint(!visibleOnPrint)}
        >
          {visibleOnPrint ? <Eye size={12} /> : <EyeOff size={12} />}
        </button>
      </HorizontalBlock>
      <EditedInputContainer $direction={!dispositionColumn}>
        {label && (
          <Label $bold={isBold} $italic={isItalic}>
            {label}
          </Label>
        )}
        <Input
          type={inputType ? inputType : "text"}
          $bold={isBold}
          $italic={isItalic}
          value={value}
          placeholder={placeholder}
          onChange={({ target }) => setValue(target.value)}
        />
      </EditedInputContainer>
    </div>
  );
}

function App() {
  const [orgLogoFile, setOrgLogoFile] = useState(null);
  const [seeResult, setSeeResult] = useState(false);
  const [table, setTable] = useState([]);
  const [paymentMode, setPaymentMode] = useState("");
  const [customPaymentMode, setCustomPaymentMode] = useState("");
  const [total, setTotal] = useState(table.reduce((a, b) => a + b.HT, 0));
  const [currency, setCurrency] = useState("€");
  const [currencyToWord, setCurrencyToWord] = useState("");
  const [invoice, setInvoice] = useState({
    seller: {
      name: "",
      address: "",
      email: "",
      tel: "",
      nif: "",
      stat: "",
    },
    buyer: {
      name: "",
      address: "",
      email: "",
      tel: "",
      nif: "",
      stat: "",
    },
  });
  useEffect(() => {
    setTotal(table.reduce((a, b) => parseFloat(a) + parseFloat(b.HT), 0));
  }, [table]);

  useEffect(() => {
    switch (currency) {
      case "$":
        return setCurrencyToWord(`dollars`);
      case "€":
        return setCurrencyToWord(`euros`);
      default:
        return setCurrencyToWord(`(monnaie non spécifiée)`);
    }
  }, [currency]);
  return (
    <div className={seeResult ? "see-result" : ""}>
      <nav>
        <h2>SG' Facture</h2>
        <HorizontalBlock style={{ justifyContent: "flex-end" }}>
          <button
            className='status-button'
            onClick={() => {
              setSeeResult(true);
              window.print();
            }}
          >
            Imprimer
          </button>
          <button
            className='status-button'
            onClick={() => setSeeResult(!seeResult)}
          >
            {seeResult ? "Edition" : "Resultat"}
          </button>
          <Input
            className='status-button'
            value={currency}
            onChange={({ target }) => setCurrency(target.value)}
            placeholder='Monnaie'
          />
        </HorizontalBlock>
      </nav>
      <BillContainer>
        <HorizontalBlock style={{ width: "780px" }}>
          <VerticalBlock>
            {orgLogoFile ? (
              <Logo
                src={URL.createObjectURL(orgLogoFile)}
                alt={orgLogoFile.name}
              />
            ) : (
              <Label style={{ paddingBlock: "20px" }} $bold={true}>
                Logo
              </Label>
            )}
            <Input
              type='file'
              accept='.jpeg, .jpg, .png, .svg'
              onChange={(e) => {
                setOrgLogoFile(e.target.files[0]);
              }}
            />

            <EditedInput placeholder='GR Tech' />
            <EditedInput
              placeholder='Adresse'
              initValue='Antsirabe Madagascar'
            />
            <EditedInput placeholder='Code postal' initValue='110 Antsirabe' />
            <EditedInput placeholder='Email' />
            <EditedInput placeholder='Tél' />
            <EditedInput
              label='NIF:'
              bold={true}
              placeholder='NIF'
              initValue='5019094922'
            />
            <EditedInput
              label='STAT:'
              bold={true}
              placeholder='STAT'
              initValue='63122 12 2025 0 00103'
            />
          </VerticalBlock>

          <VerticalBlock>
            <Title>Facture</Title>
            <EditedInput
              label={"Réference:"}
              initValue={format(new Date(), "dMMyy-")}
              bold={true}
              italic={false}
            />
            <EditedInput
              label={"Date:"}
              initValue={format(new Date(), "d MMMM yyyy", { locale: fr })}
              bold={true}
              italic={false}
              inputType={"text"}
            />
            <div style={{ marginTop: "50px" }}></div>
            <Label>Client :</Label>
            <EditedInput bold={true} placeholder="ARCHIT'AIDE" />
            <EditedInput placeholder='Nom' />
            <EditedInput placeholder='Adresse' />
            <EditedInput placeholder='Code postal' />
            <EditedInput placeholder='Email' />
            <EditedInput placeholder='Tél' />
            <EditedInput label='SIREN:' bold={true} placeholder='SIRET' />
          </VerticalBlock>
        </HorizontalBlock>
        <HorizontalBlock>
          <ModalTableBill setTable={setTable} />
        </HorizontalBlock>
        <HorizontalBlock>
          <table>
            <thead>
              <tr>
                <th>Réf</th>
                <th>Désignation</th>
                <th>Unité</th>
                <th>Quantité</th>
                <th>Prix unitaire</th>
                <th>Prix HT</th>
              </tr>
            </thead>
            <tbody>
              {table.map((val) => (
                <tr key={val.id}>
                  <td>
                    <div
                      style={{
                        display: "flex",
                        gap: "5px",
                        alignItems: "center",
                        justifyContent: "space-around",
                      }}
                    >
                      <div className='vertical-opt-container'>
                        <ModalTableBill table={val} setTable={setTable} />
                        <button
                          className='btn-opt'
                          onClick={() => {
                            setTable((oldvalue) =>
                              oldvalue.filter((tab) => tab.id != val.id)
                            );
                          }}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                      {val.ref}
                    </div>
                  </td>
                  <td>{val.designation}</td>
                  <td>{val.unity}</td>
                  <td>{parseFloat(val.quantity).toFixed(2)}</td>
                  <td>
                    {parseFloat(val.unitPrice).toFixed(2)} {currency}
                  </td>
                  <td>
                    {parseFloat(val.HT).toFixed(2)} {currency}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </HorizontalBlock>
        <HorizontalBlock>
          <Label $bold={true}>
            Arrêtée la présente facture à la somme de: &ldquo;
            {n2words(isNaN(total) ? 0 : total, { lang: "fr" })
              .toUpperCase()
              .replaceAll(" ", "-")}{" "}
            {currencyToWord.toUpperCase()} &rdquo;
          </Label>
        </HorizontalBlock>
        <HorizontalBlock style={{ justifyContent: "flex-end" }}>
          <VerticalBlock style={{ gap: "10px" }}>
            <HorizontalBlock
              style={{ justifyContent: "space-between", width: "100%" }}
            >
              SOUS-TOTAL{" "}
              <Label>
                {total.toFixed(2)} {currency}
              </Label>
            </HorizontalBlock>
            <HorizontalBlock
              style={{
                justifyContent: "space-between",
                width: "100%",
                paddingBottom: "10px",
              }}
            >
              TVA (20%) <Label>NON APPLICABLE</Label>
            </HorizontalBlock>
            <HorizontalBlock
              style={{
                justifyContent: "space-between",
                width: "100%",
                fontWeight: "700",
                borderTop: "2px solid",
                borderWidth: "thick",
                paddingBlock: "10px",
                fontSize: "1.3rem",
              }}
            >
              TOTAL{" "}
              <span>
                {total.toFixed(2)} {currency}
              </span>
            </HorizontalBlock>
          </VerticalBlock>
        </HorizontalBlock>
        <HorizontalBlock style={{ justifyContent: "flex-start" }}>
          <VerticalBlock>
            <strong>Condition de paiement:</strong>
            <br />
            <EditedInput
              bold={true}
              label='Délai de paiement'
              placeholder='30 jours'
            />
            <EditedInput
              bold={true}
              label='Pénalité de retard'
              placeholder='3 fois le taux légal'
            />
            <div>
              <strong>Mode de paiement :</strong>
              <select
                className={paymentMode == "autre" ? "hidden" : ""}
                onChange={({ target }) => setPaymentMode(target.value)}
              >
                <option value='Taptap Send'>Taptap Send</option>
                <option value='Virement Bancaire'>Virement Bancaire</option>
                <option value='Paypal'>Paypal</option>
                <option value='Payoneer'>Payoneer</option>
                <option value='autre'>Autre</option>
              </select>
              {paymentMode == "autre" && (
                <>
                  {""}
                  <Input
                    $bold={true}
                    type='text'
                    value={customPaymentMode}
                    onChange={({ target }) =>
                      setCustomPaymentMode(target.value)
                    }
                  />
                </>
              )}
            </div>
          </VerticalBlock>
        </HorizontalBlock>
      </BillContainer>
    </div>
  );
}

export default App;
