export const MARGIN_ERROR = 45000; // Umbral del determinante (Área relativa).
/*
	Margen de error para determinar la colinealidad planetaria. 
	Como la simulación es por pasos discretos (1 día) y los planetas se desplazan 
	decenas de kilómetros por paso, un determinante de cero exacto es improbable.

	Un umbral de 45000 en el determinante permite detectar alineaciones con una 
	desviación física de pocos kilómetros, lo cual es coherente para capturar 
	Un umbral de 45000 en el determinante permite detectar alineaciones con una 
	desviación física de pocos kilómetros, lo cual es coherente para capturar 
	periodos de condiciones óptimas sin perder precisión astronómica.
*/

export enum WeatherType {
	Drought = "DROUGHT",
	Rain = "RAIN",
	Optimal = "OPTIMAL",
	Normal = "NORMAL",
}
