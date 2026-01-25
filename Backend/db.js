import mysql from "mysql2/promise";

export const db = mysql.createPool({
  host: "student.veleri.hr",
  user: "rsersic",
  password: "11",
  database: "rsersic",
});
