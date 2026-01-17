import type { CartesianCoordinates, PolarCoordinates } from "../types/math";
import { degreesToRadians, polarToCartesian } from "../utils/math";

export class Planet {
	#name: string;
	#angularVelocity: number;
	#radius: number;
	#angle: number;

	constructor(name: string, radius: number, angularVelocity: number) {
		this.#name = name;
		this.#radius = radius;
		this.#angularVelocity = angularVelocity;
		this.#angle = 0;
	}

	get name() {
		return this.#name;
	}

	get angularVelocity() {
		return this.#angularVelocity;
	}

	get linearVelocity() {
		const angularVelocityRad = degreesToRadians(this.#angularVelocity);
		return angularVelocityRad * this.#radius;
	}

	get polarPosition(): PolarCoordinates {
		return { radius: this.#radius, angle: this.#angle };
	}

	get cartesianPosition(): CartesianCoordinates {
		return polarToCartesian(this.polarPosition);
	}

	setPosition(time: number) {
		this.#angle = this.#angularVelocity * time;
		return this;
	}
}
