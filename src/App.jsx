import { useState } from "react";
import { categories, products as initialProducts } from "./assets/data";

export default function App() {
  const [productList, setProductList] = useState(initialProducts);
  const [purchaseList, setPurchaseList] = useState([]);

  const [selectedCategoryId, setSelectedCategoryId] = useState("All");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [amount, setAmount] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Use 'category' instead of 'categoryID' based on your data.js
  const filteredProducts =
    selectedCategoryId === "All"
      ? productList
      : productList.filter(
          (p) => String(p.category) === String(selectedCategoryId),
        );

  // Use 'id' instead of 'productID' based on your data.js
  const currentProduct = productList.find(
    (p) => String(p.id) === String(selectedProductId),
  );

  const grandTotal = purchaseList.reduce(
    (total, item) => total + item.subTotal,
    0,
  );

  const handleCategoryChange = (e) => {
    setSelectedCategoryId(e.target.value);
    setSelectedProductId("");
    setAmount("");
    setErrorMsg("");
  };

  const handleProductChange = (e) => {
    setSelectedProductId(e.target.value);
    setAmount("");
    setErrorMsg("");
  };

  const handleAddItem = () => {
    if (!currentProduct) return;

    const numericAmount = Number(amount);

    if (numericAmount > currentProduct.inventory) {
      setErrorMsg(`Not enough item, only ${currentProduct.inventory} left`);
      return;
    }

    // Use 'sellPrice' instead of 'price' based on your data.js
    const discountAmount =
      currentProduct.sellPrice * (currentProduct.discount / 100);
    const discountedPrice = currentProduct.sellPrice - discountAmount;
    const subTotal = discountedPrice * numericAmount;

    setProductList((prevProducts) =>
      prevProducts.map((p) =>
        String(p.id) === String(currentProduct.id)
          ? { ...p, inventory: p.inventory - numericAmount }
          : p,
      ),
    );

    setPurchaseList((prevList) => {
      const existingItemIndex = prevList.findIndex(
        (item) => String(item.id) === String(currentProduct.id),
      );

      if (existingItemIndex >= 0) {
        const updatedList = [...prevList];
        const item = updatedList[existingItemIndex];
        item.amount += numericAmount;
        item.subTotal += subTotal;
        return updatedList;
      } else {
        return [
          ...prevList,
          {
            ...currentProduct,
            amount: numericAmount,
            subTotal: subTotal,
            // Use 'id' to find the category icon
            icon:
              categories.find(
                (c) => String(c.id) === String(currentProduct.category),
              )?.icon || "",
          },
        ];
      }
    });

    setAmount("");
    setErrorMsg("");
  };

  return (
    <div
      className="container"
      style={{ padding: "20px", fontFamily: "sans-serif" }}
    >
      <div style={{ marginBottom: "15px" }}>
        <label style={{ marginRight: "10px" }}>Select Category:</label>
        <select value={selectedCategoryId} onChange={handleCategoryChange}>
          <option value="All">All</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.title}
            </option>
          ))}
        </select>
      </div>

      <div
        style={{
          marginBottom: "20px",
          display: "flex",
          alignItems: "center",
          gap: "15px",
        }}
      >
        <div>
          <label style={{ marginRight: "10px" }}>Select Product:</label>
          <select value={selectedProductId} onChange={handleProductChange}>
            <option value="">Please Select An Item</option>
            {filteredProducts.map((prod) => (
              <option key={prod.id} value={prod.id}>
                {prod.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ marginRight: "10px" }}>Amount:</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => {
              const val = e.target.value;
              setAmount(val === "" ? "" : Number(val));
              setErrorMsg("");
            }}
            disabled={!selectedProductId}
            style={{ width: "60px" }}
            min="1"
          />
        </div>

        <button
          onClick={handleAddItem}
          disabled={amount <= 0 || !selectedProductId}
          style={{
            padding: "5px 15px",
            backgroundColor:
              amount <= 0 || !selectedProductId ? "#ccc" : "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor:
              amount <= 0 || !selectedProductId ? "not-allowed" : "pointer",
          }}
        >
          Add Item
        </button>

        {errorMsg && <span style={{ color: "red" }}>{errorMsg}</span>}
      </div>

      <hr style={{ margin: "20px 0" }} />

      <table
        style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}
      >
        <thead>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <th>#</th>
            <th>ID</th>
            <th>Item</th>
            <th>Category</th>
            <th>Price</th>
            <th>Discount</th>
            <th>Amount</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {purchaseList.map((item, index) => (
            <tr key={item.id} style={{ borderBottom: "1px solid #ddd" }}>
              <td>{index}</td>
              <td>{item.id}</td>
              <td>{item.title}</td>
              <td>{item.icon}</td>
              <td>{item.sellPrice}</td>
              <td>{item.discount}%</td>
              <td>{item.amount}</td>
              <td>{item.subTotal.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: "20px", fontWeight: "bold" }}>
        Total: {grandTotal.toFixed(2)}
      </div>
    </div>
  );
}
