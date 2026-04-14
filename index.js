const express = require("express");
//const bodyParser = require("body-parser");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(bodyParser.json());

const filePath = path.join(__dirname, "products.json");

// Helper function to read products.json
const readProducts = () => {
  const data = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(data);
};

// Helper function to write to products.json
const writeProducts = (data) => {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

// -------------------- API Endpoints --------------------

// GET /products - Retrieve all products
app.get("/products", (req, res) => {
  const products = readProducts();
  res.json(products);
});

// GET /products/:id - Retrieve a product by ID
app.get("/products/:id", (req, res) => {
  const products = readProducts();
  const product = products.find((p) => p.id == req.params.id);
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }
  res.json(product);
});

// POST /products - Add a new product
app.post("/products", (req, res) => {
  const products = readProducts();
  const { id, name, price } = req.body;

  if (!id || !name || price === undefined) {
    return res.status(400).json({ message: "Please provide id, name, and price" });
  }

  const exists = products.find((p) => p.id == id);
  if (exists) {
    return res.status(400).json({ message: "Product with this ID already exists" });
  }

  const newProduct = { id, name, price };
  products.push(newProduct);
  writeProducts(products);

  res.status(201).json({ message: "Product added", product: newProduct });
});

// PUT /products/:id - Update product name and/or price
app.put("/products/:id", (req, res) => {
  const products = readProducts();
  const product = products.find((p) => p.id == req.params.id);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  const { name, price } = req.body;

  // If nothing is provided
  if (name === undefined && price === undefined) {
    return res.status(400).json({ message: "Please provide name and/or price to update" });
  }

  // Update fields if provided
  if (name !== undefined) product.name = name;
  if (price !== undefined) product.price = price;

  writeProducts(products);

  res.json({ message: "Product updated", product });
});


// DELETE /products/:id - Delete a product
app.delete("/products/:id", (req, res) => {
  let products = readProducts();
  const product = products.find((p) => p.id == req.params.id);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  products = products.filter((p) => p.id != req.params.id);
  writeProducts(products);

  res.json({ message: "Product deleted" });
});

// -------------------- Start Server --------------------
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
