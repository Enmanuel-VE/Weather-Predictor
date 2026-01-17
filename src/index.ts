import express from "express";
import { getWeather, seedDatabase } from "./controllers";

const app = express();
app.use(express.json());

const PORT = 3000;

seedDatabase(); // Inicializar base de datos y simulación si es necesario

app.get("/weathers", getWeather); // Endpoint

app.listen(PORT, () => {
	console.log(`Server running on port: ${PORT}`);
	console.log(`Endpoint disponible: http://localhost:${PORT}/weathers?day=X`);
});
