import type { Planet } from "./Planet";

export class SolarSystem {
	#planets = new Map<string, Planet>();
	#time = 0;

	constructor(planets: Planet[]) {
		planets.forEach((p) => {
			this.#planets.set(p.name.toLowerCase(), p);
		});
	}

	get planets() {
		return this.#planets;
	}

	get currentTime() {
		return this.#time;
	}

	getPlanet(name: string) {
		const planet = this.#planets.get(name.toLowerCase());
		if (!planet) throw new Error("No found planet");

		return planet;
	}

	setTime(time: number) {
		this.#time = time;
		this.planets.forEach((p) => {
			p.setPosition(time);
		});
		return this;
	}
}
