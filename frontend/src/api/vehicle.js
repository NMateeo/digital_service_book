const API_URL = "http://localhost:3000";
fetch(`${API_URL}/auth/login`);
fetch(`${API_URL}/users`);

export async function getVehicles() {
	const res = await fetch(`${API_URL}/vehicles`);
	if (!res.ok) throw new Error("Nie udało się pobrać pojazdów");
	return res.json();
}

export async function addVehicle({
	brand,
	model,
	year,
	mileage,
	country,
	description,
	registrationNumber,
}) {
	const res = await fetch(`${API_URL}/vehicles`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			brand,
			model,
			year: Number(year),
			mileage: Number(mileage),
			country,
			description,
			registrationNumber,
		}),
	});

	if (!res.ok) {
		const msg = await res.text();
		throw new Error(msg || "Nie udało się dodać pojazdu");
	}

	return res.json();
}

export async function deleteVehicle(id) {
	const res = await fetch(`${API_URL}/vehicles/${id}`, {
		method: "DELETE",
	});

	if (!res.ok) {
		const msg = await res.text();
		throw new Error(msg || "Nie udało się usunąć pojazdu");
	}

	return res.json();
}

export async function getVehicle(id) {
	const res = await fetch(`${API_URL}/vehicles/${id}`);

	if (!res.ok) {
		const msg = await res.text();
		throw new Error(msg || "Nie udało się pobrać pojazdu");
	}

	return res.json();
}

export async function getVehicleHistory(vehicleId) {
	const res = await fetch(`${API_URL}/vehicles/${vehicleId}/history`);

	if (!res.ok) {
		const msg = await res.text();
		throw new Error(msg || "Nie udało się pobrać historii pojazdu");
	}

	return res.json();
}

export async function addVehicleHistory(
	vehicleId,
	{ eventDate, mileage, description }
) {
	const res = await fetch(`${API_URL}/vehicles/${vehicleId}/history`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ eventDate, mileage, description }),
	});

	if (!res.ok) {
		const msg = await res.text();
		throw new Error(msg || "Nie udało się dodać wpisu do historii");
	}

	return res.json();
}

export async function deleteVehicleHistory(vehicleId, historyId) {
	const res = await fetch(
		`${API_URL}/vehicles/${vehicleId}/history/${historyId}`,
		{ method: "DELETE" }
	);

	if (!res.ok) {
		const msg = await res.text();
		throw new Error(msg || "Nie udało się usunąć wpisu historii");
	}

	return res.json();
}

export async function confirmVehicleHistory(vehicleId, historyId) {
	const res = await fetch(
		`${API_URL}/vehicles/${vehicleId}/history/${historyId}/confirm`,
		{ method: "PATCH" }
	);

	if (!res.ok) {
		const msg = await res.text();
		throw new Error(msg || "Nie udało się potwierdzić wpisu historii");
	}

	return res.json();
}
