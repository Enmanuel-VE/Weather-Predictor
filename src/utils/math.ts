import type { CartesianCoordinates, PolarCoordinates } from "../types/math";

export const roundToOneDecimal = (value: number): number =>
	Math.round(value * 10) /
	10; /* Útil, ya que se sugiere el uso de un solo punto decimal. */

export const degreesToRadians = (degrees: number) => (degrees * Math.PI) / 180;

export const polarToCartesian = ({ radius, angle }: PolarCoordinates) => {
	const angleRad = degreesToRadians(angle);
	const x = roundToOneDecimal(radius * Math.cos(angleRad));
	const y = roundToOneDecimal(radius * Math.sin(angleRad));

	return { x, y };
};

export const cartesianToPolar = ({ x, y }: CartesianCoordinates) => {
	const radius = roundToOneDecimal(Math.sqrt(x * x + y * y));
	const angle = roundToOneDecimal(Math.atan2(y, x));

	return { radius, angle };
};

export const pseudoCrossProduct = (
	vector1: CartesianCoordinates,
	vector2: CartesianCoordinates,
): number => {
	return roundToOneDecimal(vector1.x * vector2.y - vector1.y * vector2.x);
};

export const DeteterminatedThreePoints = (points: CartesianCoordinates[]) => {
	const [p1, p2, p3] = points;

	if (!p1 || !p2 || !p3) throw new Error("No found points");

	return roundToOneDecimal(
		p1.x * (p2.y - p3.y) + p2.x * (p3.y - p1.y) + p3.x * (p1.y - p2.y),
	);
};

export const haveSameSign = (nums: number[]): boolean => {
	const allPositive = nums.every((n) => n >= 0);
	const allNegative = nums.every((n) => n <= 0);
	return allPositive || allNegative;
};

export const perimeterShape = (points: CartesianCoordinates[]) => {
	return points.reduce((acc, point, i) => {
		const nextPoint = points[(i + 1) % points.length]; // AB -> BC -> CA, así logro hacer un ciclo.

		if (!nextPoint) throw new Error("No found next point");

		const dx = roundToOneDecimal(nextPoint.x - point.x);
		const dy = roundToOneDecimal(nextPoint.y - point.y);

		return roundToOneDecimal(acc + Math.sqrt(dx * dx + dy * dy));
	}, 0);
};
