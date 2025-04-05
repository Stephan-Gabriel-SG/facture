import { useState } from "react";
import "./App.css";
import styled from "styled-components";

const BillContainer = styled.div`
  position: relative;
  width: 100%;
`;
const HorizontalBlock = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  gap: 10px;
  justify-content: space-evenly;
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
  font-size: 1.2rem;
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
  padding-block: 10px;
  display: flex;
  flex-direction: ${({ $direction }) => ($direction ? "row" : "column")};
  align-items: ${({ $direction }) => ($direction ? "center" : "")};
  gap: 10px;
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
    <div className={!visibleOnPrint ? ".hidden-on-print" : ""}>
      <HorizontalBlock>
        <button onClick={() => setIsBold(!isBold)}>G</button>
        <button onClick={() => setIsItalic(!isItalic)}>
          <em>I</em>
        </button>
        <button onClick={() => setDispositionColumn(!dispositionColumn)}>
          {dispositionColumn ? "ligne" : "colonne"}
        </button>
        <button onClick={() => setVisibleOnPrint(!visibleOnPrint)}>
          {visibleOnPrint ? "cacher" : "voir"}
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
  return (
    <div className={seeResult ? "see-result" : ""}>
      <nav>
        <h2>SG' Facture</h2>
        <button
          className="status-button"
          onClick={() => setSeeResult(!seeResult)}
        >
          {seeResult ? "Edition" : "Resultat"}
        </button>
      </nav>
      <BillContainer>
        <HorizontalBlock>
          <VerticalBlock>
            {orgLogoFile ? (
              <Logo
                src={URL.createObjectURL(orgLogoFile)}
                alt={orgLogoFile.name}
              />
            ) : (
              <Label $bold={true}>Logo</Label>
            )}
            <Input
              type="file"
              accept=".jpeg, .jpg, .png, .svg"
              onChange={(e) => {
                setOrgLogoFile(e.target.files[0]);
              }}
            />
            <Title>GR-Tech</Title>
            <EditedInput placeholder="Adresse" />
            <EditedInput placeholder="Code postal" />
            <EditedInput placeholder="Email" />
            <EditedInput placeholder="Tél" />
            <EditedInput label="NIF:" bold={true} placeholder="NIF" />
            <EditedInput label="STAT:" bold={true} placeholder="STAT" />
          </VerticalBlock>

          <VerticalBlock>
            <Title>Facture</Title>
            <EditedInput
              label={"Réference:"}
              initValue={""}
              bold={true}
              italic={false}
            />
            <EditedInput
              label={"Date:"}
              initValue={new Date()}
              bold={true}
              italic={false}
              inputType={"date"}
            />
            <div style={{ marginTop: "20px" }}></div>
            <Label>Client :</Label>
            <EditedInput bold={true} placeholder="ARCHIT'AIDE" />
            <EditedInput placeholder="Adresse" />
            <EditedInput placeholder="Code postal" />
            <EditedInput placeholder="Email" />
            <EditedInput placeholder="Tél" />
            <EditedInput label="SIRET:" bold={true} placeholder="SIRET" />
          </VerticalBlock>
        </HorizontalBlock>
      </BillContainer>
    </div>
  );
}

export default App;
