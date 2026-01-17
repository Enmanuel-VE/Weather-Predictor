import { WeatherType } from "../constants/weather";
import type { Planet } from "../domain/Planet";
import weatherPredictorCore from "./weather.service";

interface SimulationConfig {
	range: { start: number; end: number };
	planets: Planet[];
}

export const simulation = ({ range, planets }: SimulationConfig) => {
	const counters = { drought: 0, rain: 0, optimal: 0 };

	let maxRainIntensity = { day: 0, perimeter: 0 };
	let lastWeather: WeatherType | null = null;

	for (let day = range.start; day <= range.end; day++) {
		const report = weatherPredictorCore({ planets, time: day });

		// Contar Períodos (usando cambio de estado).
		if (report.weather !== lastWeather) {
			switch (report.weather) {
				case WeatherType.Drought:
					counters.drought++;
					break;
				case WeatherType.Rain:
					counters.rain++;
					break;
				case WeatherType.Optimal:
					counters.optimal++;
					break;
			}
		}

		// Buscar el pico máximo de lluvia.
		const isRain = report.weather === WeatherType.Rain;
		const isRainWithMoreIntensity =
			report.perimeter > maxRainIntensity.perimeter;

		if (isRain && isRainWithMoreIntensity)
			maxRainIntensity = { day: day, perimeter: report.perimeter };

		lastWeather = report.weather;
	}

	return { counters, maxRainIntensity };
};
