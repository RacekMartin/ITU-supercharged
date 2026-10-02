import cors from "cors";
import express from "express";
import { mainRouter } from "./routes";

const app = express();
const port = process.env.PORT ? Number(process.env.PORT) : 3000;

app.use(cors());
app.use(express.json());
app.use(mainRouter);

app.get("/health", (_request, response) => {
    response.json({ status: "ok" });
});

app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});
