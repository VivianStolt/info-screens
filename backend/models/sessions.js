export class Session {
	constructor(id) {
		this.id = id;
		this.name = `Session ${id}`;
		this.drivers = [];
		this.latestLaps = [];
	}
}

export class Driver {
	constructor(name, carID) {
		this.name = name;
		this.car = carID;
		this.laps = [];
		this.lastLap = null;
	}
}
