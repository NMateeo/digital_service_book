import { useEffect, useState } from "react";
import { getVehicles, addVehicle, deleteVehicle } from "../api/vehicle";

function VehicleLists() {
	const [vehicles, setVehicles] = useState([]);
	const handleDelete = async id => {
		const confirmed = window.confirm("Na pewno chcesz usunąć ten pojazd?");
		if (!confirmed) return;

		setError(null);

		try {
			await deleteVehicle(id);
			setVehicles(prev => prev.filter(v => v.id !== id));
		} catch (err) {
			setError(err.message);
		}
	};

	const [brand, setBrand] = useState("");
	const [model, setModel] = useState("");
	const [year, setYear] = useState("");
	const [mileage, setMileage] = useState("");
	const [country, setCountry] = useState("");
	const [description, setDescription] = useState("");

	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	useEffect(() => {
		const load = async () => {
			try {
				setLoading(true);
				const data = await getVehicles();
				setVehicles(data);
			} catch (err) {
				setError(err.message);
			} finally {
				setLoading(false);
			}
		};

		load();
	}, []);

	const handleSubmit = async e => {
		e.preventDefault();
		setError(null);

		try {
			const newVehicle = await addVehicle({
				brand,
				model,
				year,
				mileage,
				country,
				description,
			});

			setVehicles(prev => [...prev, newVehicle]);

			setBrand("");
			setModel("");
			setYear("");
			setMileage("");
			setCountry("");
			setDescription("");
		} catch (err) {
			setError(err.message);
		}
	};

	return (
		<div style={{ padding: "1rem" }}>
			<h1>Pojazdy</h1>
			<ul>
				{vehicles.map(v => (
					<li key={v.id}>
						<strong>
							{v.brand} {v.model}
						</strong>{" "}
						— {v.year}, {v.mileage} km, {v.country}
						{v.description && <> — {v.description}</>}
						<button
							style={{ marginLeft: "8px" }}
							onClick={() => handleDelete(v.id)}>
							Usuń
						</button>
					</li>
				))}
			</ul>

			<form onSubmit={handleSubmit} style={{ marginBottom: "1rem" }}>
				<div>
					<label>
						Marka:
						<input
							value={brand}
							onChange={e => setBrand(e.target.value)}
							required
						/>
					</label>
				</div>

				<div>
					<label>
						Model:
						<input
							value={model}
							onChange={e => setModel(e.target.value)}
							required
						/>
					</label>
				</div>

				<div>
					<label>
						Rok:
						<input
							type='number'
							value={year}
							onChange={e => setYear(e.target.value)}
							required
						/>
					</label>
				</div>

				<div>
					<label>
						Przebieg:
						<input
							type='number'
							value={mileage}
							onChange={e => setMileage(e.target.value)}
							required
						/>
					</label>
				</div>

				<div>
					<label>
						Kraj:
						<input
							value={country}
							onChange={e => setCountry(e.target.value)}
							required
						/>
					</label>
				</div>

				<div>
					<label>
						Opis:
						<textarea
							value={description}
							onChange={e => setDescription(e.target.value)}
						/>
					</label>
				</div>

				<button type='submit'>Dodaj pojazd</button>
			</form>

			{loading && <p>Ładowanie...</p>}
			{error && <p style={{ color: "red" }}>Błąd: {error}</p>}

			<ul>
				{vehicles.map(v => (
					<li key={v.id}>
						<strong>
							{v.brand} {v.model}
						</strong>{" "}
						— {v.year}, {v.mileage} km, {v.country}
						{v.description && <> — {v.description}</>}
					</li>
				))}
			</ul>
		</div>
	);
}

export default VehicleLists;
