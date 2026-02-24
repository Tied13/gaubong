const express = require("express");
const sql = require("mssql");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// --- CẤU HÌNH DATABASE ---
const config = {
  user: "toan2",
  password: "123456",
  server: "localhost",
  database: "ToanBanGauDB",
  options: { encrypt: true, trustServerCertificate: true },
};

// Kết nối SQL
sql
  .connect(config)
  .then((pool) => {
    if (pool.connected) console.log("✅ Đã kết nối SQL Server thành công!");
  })
  .catch((err) => console.error("❌ Lỗi kết nối SQL:", err));

// --- 1. API CHO SLIDER (Cũ) ---
app.get("/api/get-sliders", async (req, res) => {
  try {
    const result = await sql.query("SELECT * FROM SliderData ORDER BY id DESC");
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/add-slider", async (req, res) => {
  try {
    const { img, title, desc } = req.body;
    await sql.query`INSERT INTO SliderData (imgUrl, title, description) VALUES (${img}, ${title}, ${desc})`;
    res.json({ success: true, message: "Đã thêm Slider thành công!" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// --- 2. API CHO SẢN PHẨM (MỚI) ---
// Lấy danh sách sản phẩm
app.get("/api/get-products", async (req, res) => {
  try {
    const result = await sql.query("SELECT * FROM SanPham ORDER BY id DESC");
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Thêm sản phẩm mới
app.post("/api/add-product", async (req, res) => {
  try {
    const { name, price, img } = req.body;
    if (!name || !price || !img)
      return res
        .status(400)
        .json({ success: false, message: "Thiếu thông tin!" });

    await sql.query`INSERT INTO SanPham (name, price, imgUrl) VALUES (${name}, ${price}, ${img})`;
    res.json({ success: true, message: "Đã thêm Gấu bông mới thành công!" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

const PORT = 3000;
app.listen(PORT, () =>
  console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`),
);
