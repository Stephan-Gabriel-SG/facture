import { PenLine } from "lucide-react";
import { useState } from "react";
import Modal from "react-modal";
import styled from "styled-components";

const Input = styled.input`
  font-size: 1rem;
  padding: 8px;
  font-style: ${({ $italic }) => ($italic ? "italic" : "normal")};
  font-weight: ${({ $bold }) => ($bold ? "700" : "400")};
`;
const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
  justify-content: center;

  & div {
    display: grid;
    gap: 10px;
    text-align: left;
  }
`;

Modal.setAppElement("#root");
function ModalTableBill({
  table = {
    id: null,
    ref: "",
    designation: "",
    unity: "",
    quantity: 0,
    unitPrice: 0,
  },
  setTable,
}) {
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [reference, setReference] = useState(table.ref);
  const [designation, setDesignation] = useState(table.designation);
  const [unity, setUnity] = useState(table.unity);
  const [quantity, setQuantity] = useState(Number(table.quantity));
  const [unitPrice, setUnitPrice] = useState(Number(table.unitPrice));

  const initValue = () => {
    setReference("");
    setDesignation("");
    setUnity("");
    setQuantity(0);
    setUnitPrice(0);
    closeModal();
  };
  const openModal = () => setModalIsOpen(true);
  const closeModal = () => setModalIsOpen(false);
  const handleOnSubmit = (e) => {
    e.preventDefault();
    const formattedQuantity = Number(quantity);
    const formattedUnitPrice = Number(unitPrice);
    const HT = formattedQuantity * formattedUnitPrice;

    if (table.id) {
      setTable((oldValue) =>
        oldValue.map((val) =>
          val.id == table.id
            ? {
                ...val,
                ref: reference,
                designation,
                unity,
                quantity: formattedQuantity,
                unitPrice: formattedUnitPrice,
                HT,
              }
            : val
        )
      );
      initValue();
      return;
    }
    setTable((oldValue) => [
      ...oldValue,
      {
        ref: reference,
        designation,
        unity,
        quantity: formattedQuantity,
        unitPrice: formattedUnitPrice,
        HT,
        id: Date.now(),
      },
    ]);
    initValue();
  };
  return (
    <div>
      <button className={table.id ? "btn-opt" : ""} onClick={openModal}>
        {table.id ? <PenLine size={12} /> : "Ajouter donnée"}
      </button>
      <Modal
        isOpen={modalIsOpen}
        onRequestClose={closeModal}
        contentLabel="Exemple de modal"
        style={{
          overlay: {
            backgroundColor: "rgba(0, 0, 0, 0.5)",
          },
          content: {
            borderRadius: "20px",
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            maxHeight: "72%",
            margin: "auto",
            width: "300px",
            padding: "20px",
            justifyItems: "center",
            justifyContent: "center",
            textAlign: "center",
          },
        }}
      >
        <Form onSubmit={handleOnSubmit}>
          <h2>{table.id ? "Modification" : "Ajout"}</h2>
          <br />
          <div>
            <label>Réference</label>
            <Input
              type="text"
              value={reference}
              onChange={({ target }) => setReference(target.value)}
              placeholder="Réf"
              required
            />
          </div>
          <div>
            <label>Désignation</label>
            <Input
              type="text"
              value={designation}
              onChange={({ target }) => setDesignation(target.value)}
              placeholder="Désignation"
              required
            />
          </div>
          <div>
            <label>Unité</label>
            <Input
              type="text"
              value={unity}
              onChange={({ target }) => setUnity(target.value)}
              placeholder="Unité"
              required
            />
          </div>
          <div>
            <label>Quantité</label>
            <Input
              type="number"
              value={quantity}
              onChange={({ target }) => setQuantity(target.value)}
              placeholder="Quantité"
              required
            />
          </div>
          <div>
            <label>Prix Unitaire</label>
            <Input
              type="number"
              value={unitPrice}
              onChange={({ target }) => setUnitPrice(target.value)}
              placeholder="Prix Unitaire"
              required
            />
          </div>
          <label>
            Prix HT : {isNaN(unitPrice * quantity) ? "-" : unitPrice * quantity}
          </label>
          <br />
          <button type="submit">Enregistrer</button>
        </Form>
      </Modal>
    </div>
  );
}

export default ModalTableBill;
