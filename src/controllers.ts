import type { Request, Response } from "express";

import { Planet } from "./domain/Planet";
import { simulation } from "./services/simulation";
import weatherPredictorCore from "./services/weather.service";
import db from "./infrastructure/db";

const planets = [
	new Planet("ferengi", 500, -1),
	new Planet("vulcano", 1000, 5),
	new Planet("betazoide", 2000, -3),
];

interface WeatherReport {
	$day: number;
	$weather: string;
	$perimeter: number;
}

export const seedDatabase = () => {
	const count = db
		.query("SELECT COUNT(*) as count FROM weather_reports")
		.get() as { count: number };

	if (!(count.count === 0)) return;

	console.log("Seeding database for 10 years...");

	const { counters, maxRainIntensity } = simulation({
		range: { start: 0, end: 3650 },
		planets,
	});

	const insert = db.prepare(
		"INSERT INTO weather_reports (day, weather, perimeter) VALUES (?, ?, ?)",
	);

	const insertTransaction = db.transaction((data: WeatherReport[]) => {
		data.forEach((item) => {
			insert.run(item.$day, item.$weather, item.$perimeter);
		});
	});

	const reports: WeatherReport[] = [];

	for (let day = 0; day <= 3650; day++) {
		const report = weatherPredictorCore({ planets, time: day });
		reports.push({
			$day: day,
			$weather: report.weather,
			$perimeter: report.perimeter,
		});
	}

	insertTransaction(reports);
	console.log("Database seeded successfully.");
	console.log("Summary 10 years:", counters);
	console.log("Max Rain Intensity:", maxRainIntensity);
};

export const getWeather = (req: Request, res: Response) => {
	const dayParam = req.query.day;

	if (dayParam === undefined)
		return res.status(400).json({ error: "Parámetro 'day' es requerido" });

	const day = Number(dayParam);

	if (Number.isNaN(day))
		return res
			.status(400)
			.json({ error: "Parámetro 'day' debe ser un número" });

	const report = db
		.query("SELECT day, weather FROM weather_reports WHERE day = ?")
		.get(day) as { day: number; weather: string } | null;

	if (!report)
		return res
			.status(404)
			.json({ error: "No hay reporte para el día especificado" });

	res.json({
		day: report.day,
		weather: report.weather,
	});
};
