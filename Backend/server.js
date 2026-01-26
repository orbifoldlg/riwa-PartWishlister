const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
const port = 3000;
/* Cors */
app.use(cors({ origin: "http://localhost:9000" }));
app.use(bodyParser.json());

/* SQL CONNECT */
const db = mysql.createConnection({
  host: "student.veleri.hr",
  user: "rsersic",
  password: "11",
  database: "rsersic",
});

db.connect((err) => {
  if (err) throw err;
  console.log("Connected to MySQL database");
});

/* Register */
app.post("/register", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).send("Missing fields");

  const query = "INSERT INTO useri (username, password) VALUES (?, ?)";
  db.query(query, [username, password], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(400).send("Username already exists or DB error");
    }
    res.send({ success: true, id: result.insertId });
  });
});

/* login */
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).send("Missing fields");

  const query = "SELECT * FROM useri WHERE username = ? AND password = ?";
  db.query(query, [username, password], (err, results) => {
    if (err) return res.status(500).send("Database error");
    if (results.length === 0)
      return res.status(401).send("Invalid credentials");

    /* Id i username */
    res.send({
      success: true,
      user: { id: results[0].id_user, username: results[0].username },
    });
  });
});

/* Dodajemo u wishlistu */
app.post("/addPart", (req, res) => {
  const {
    user_id,
    part_name,
    part_category,
    part_brand,
    part_price,
    part_url,
    part_notes,
  } = req.body;

  if (!user_id || !part_name)
    return res.status(400).send({ success: false, message: "Missing fields" });

  const query = `
    INSERT INTO part_wishlist
      (user_id, part_name, category_part, category_brand, product_url, notes)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(
    query,
    [user_id, part_name, part_category, part_brand, part_url, part_notes],
    (err, result) => {
      if (err) {
        console.error("DB ERROR:", err);
        return res.status(500).send({ success: false, message: err.message });
      }
      res.send({ success: true, partId: result.insertId });
    },
  );
});

/* myparts za specificnog usera */
app.get("/myParts/:userId", (req, res) => {
  const userId = req.params.userId;
  const query = "SELECT * FROM part_wishlist WHERE user_id = ?";
  db.query(query, [userId], (err, results) => {
    if (err)
      return res.status(500).send({ success: false, message: "DB error" });
    res.send(results);
  });
});

app.delete("/wishlist/:partId/:userId", (req, res) => {
  const { partId, userId } = req.params;
  const sql = "DELETE FROM part_wishlist WHERE part_id = ? AND user_id = ?";
  db.query(sql, [partId, userId], (err, result) => {
    if (err) return res.status(500).send("Database error");
    if (result.affectedRows === 0)
      return res.status(404).send("Part not found");
    res.send({ success: true });
  });
});

app.put("/wishlist/:partId", (req, res) => {
  const partId = req.params.partId;

  const { part_name, category_part, category_brand, product_url, notes } =
    req.body;

  if (!part_name) return res.status(400).send("part_name is required");

  const sql = `
    UPDATE part_wishlist
    SET part_name = ?,
        category_part = ?,
        category_brand = ?,
        product_url = ?,
        notes = ?
    WHERE part_id = ?
  `;

  db.query(
    sql,
    [part_name, category_part, category_brand, product_url, notes, partId],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).send("Database error");
      }
      if (result.affectedRows === 0)
        return res.status(404).send("Part not found");
      res.send({ success: true });
    },
  );
});

app.listen(port, () =>
  console.log(`Server running on http://localhost:${port}`),
);
