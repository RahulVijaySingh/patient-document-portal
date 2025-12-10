import express from "express";
import cors from "cors";
import documentsRoutes from "./documentsRoutes.js";

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Patient document portal backend running" });
});

app.use("/documents", documentsRoutes);

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
