import { MARGIN_ERROR, WeatherType } from "../constants/weather";
import type { Planet } from "../domain/Planet";
import { SolarSystem } from "../domain/SolarSystem";
import type { CartesianCoordinates } from "../types/math";
import {
	DeteterminatedThreePoints,
	haveSameSign,
	perimeterShape,
	pseudoCrossProduct,
} from "../utils/math";

export interface ConfingWeather {
	planets: Planet[];
	time: number;
}

function getAlignState(determinantAB: number) {
	const isAlignWithSun = Math.abs(determinantAB) < MARGIN_ERROR;

	return {
		type: isAlignWithSun ? WeatherType.Drought : WeatherType.Optimal,
		perimeter: 0,
	};
}

function getShapeState(
	crossProducts: number[],
	points: CartesianCoordinates[],
) {
	const isSunInside = haveSameSign(crossProducts);

	return {
		type: isSunInside ? WeatherType.Rain : WeatherType.Normal,
		perimeter: perimeterShape(points),
	};
}

function weatherPredictorCore({ planets, time }: ConfingWeather) {
	const system = new SolarSystem(planets).setTime(time);

	/* Defino los planetas */
	const ferengiCartesian = system.getPlanet("ferengi").cartesianPosition;
	const vulcanoCartesian = system.getPlanet("vulcano").cartesianPosition;
	const betazoideCartesian = system.getPlanet("betazoide").cartesianPosition;

	/* Extraigo las coordenadas rectangulares para simplificar cálculos */
	const points = [ferengiCartesian, vulcanoCartesian, betazoideCartesian];

	/*
  El determinante sirve para hacer un test de colinealidad,
  el valor que obtengo es el doble del área del triángulo formado por los puntos.

  Sí el valor es cero, los puntos son colineales.
  (Porque quiere decir que no hay espacio entro los vértices)
  */
	const determinant = DeteterminatedThreePoints(points);

	/*
  El producto cruz de los vectores interesa, ya que con ello se puede saber si el sol
  se encuentra en línea recta con los planetas,

  DetAB = 0 : El sol se encuentra en línea recta con los planetas.
  DetAB != 0 : EL sol no está en línea recta con los planetas.
  La explicación es que al hacer producto cruz lo que hacemos es obtener el
  área del paralelograma formado entre los puntos y el sol, si es cero no hay separación,
  por tanto es recto.

  Para ese caso de uso, con solo el producto cruz de dos vectores es suficiente.

  En el caso de los triángulos cambia un poco, al hacer las distintas combinaciones de
  producto cruz los que nos importa es el símbolo, si todos son positivos o negativos
  entonces el sol se encuentra dentro y caso contrario se encuentra afuera, esto se le conoce como
  test de orientación con producto cruz.
  */
	const crossProducts = points.map((point, index) => {
		const nextPoint = points[(index + 1) % points.length];
		if (!nextPoint) throw new Error("No found next point");

		return pseudoCrossProduct(point, nextPoint);
	});

	const isAlign = Math.abs(determinant) < MARGIN_ERROR;
	/*
	Teóricamente, un determinante de cero indica colinealidad perfecta entre los planetas.
	Sin embargo, debido a que la simulación avanza en pasos de 1 día, los planetas "saltan"
	en el espacio y es casi imposible coincidir en el instante exacto del cero.

	Se define el MARGIN_ERROR como un umbral de área para capturar estados de alineación
	cercanos, compensando el desplazamiento lineal de los planetas entre cada día.
	*/
	const DetAB = crossProducts[0];
	const validDeterminant = DetAB !== undefined;

	if (!validDeterminant) throw new Error("No found DetAB");

	const state = isAlign
		? getAlignState(DetAB)
		: getShapeState(crossProducts, points);

	return {
		day: time,
		weather: state.type,
		perimeter: state.perimeter, // km

		planets: Array.from(system.planets.values()).map((p) => ({
			name: p.name,
			cartesianPosition: { x: p.cartesianPosition.x, y: p.cartesianPosition.y },
			polarPosition: {
				angle: p.polarPosition.angle, // degrees
				radius: p.polarPosition.radius, // km
			},
			linearVelocity: p.linearVelocity /* km/days */,
			angularVelocity: p.angularVelocity /* degrees/days */,
		})),
	};
}

export default weatherPredictorCore;
