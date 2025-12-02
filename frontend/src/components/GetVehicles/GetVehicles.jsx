import { useEffect, useState } from "react";
import { getVehicles, addVehicle, deleteVehicle } from "../../api/vehicle";
import { Link } from "react-router-dom";

export function GetVehicles() {
	const [vehicles, setVehicles] = useState([]);

	const [currentUser, setCurrentUser] = useState(null);

	const [brand, setBrand] = useState("");
	const [model, setModel] = useState("");
	const [year, setYear] = useState("");
	const [mileage, setMileage] = useState("");
	const [country, setCountry] = useState("");
	const [description, setDescription] = useState("");
	const [registrationNumber, setRegistrationNumber] = useState("");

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

	useEffect(() => {
		const stored = localStorage.getItem("user");
		if (stored) {
			try {
				setCurrentUser(JSON.parse(stored));
			} catch (e) {
				console.error("Nie udało się odczytać usera z localStorage", e);
			}
		}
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
				registrationNumber,
			});

			setVehicles(prev => [...prev, newVehicle]);

			setBrand("");
			setModel("");
			setYear("");
			setMileage("");
			setCountry("");
			setDescription("");
			setRegistrationNumber("");
		} catch (err) {
			setError(err.message);
		}
	};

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

	return (
		<div style={{ padding: "1rem" }}>
			<h1>Baza pojazdów</h1>
			{currentUser ? (
				<p>
					Zalogowano jako: {currentUser.email} (rola: {currentUser.role})
				</p>
			) : (
				<p>Jesteś niezalogowany – masz dostęp tylko do podglądu pojazdów.</p>
			)}
			{currentUser?.role === "admin" ? (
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
							Numer rejestracyjny:
							<input
								value={registrationNumber}
								onChange={e => setRegistrationNumber(e.target.value)}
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
			) : (
				<p style={{ marginTop: "1rem" }}>
					Dodawanie pojazdów jest dostępne wyłącznie dla użytkownika
					zalogowanego jako administrator.
				</p>
			)}

			{loading && <p>Ładowanie...</p>}
			{error && <p style={{ color: "red" }}>Błąd: {error}</p>}

			{vehicles.length === 0 ? (
				<p>Brak pojazdów w bazie.</p>
			) : (
				<table
					style={{
						width: "100%",
						borderCollapse: "collapse",
						marginTop: "1rem",
					}}>
					<thead>
						<tr>
							<th
								style={{
									display: "none",
									borderBottom: "1px solid #ccc",
									textAlign: "left",
								}}>
								ID
							</th>
							<th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>
								Marka
							</th>
							<th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>
								Model
							</th>
							<th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>
								Numer rejestracyjny
							</th>
							<th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>
								Rok
							</th>
							<th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>
								Przebieg
							</th>
							<th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>
								Kraj
							</th>
							<th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>
								Opis
							</th>
							<th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>
								Akcje
							</th>
						</tr>
					</thead>
					<tbody>
						{vehicles.map(v => (
							<tr key={v.id}>
								<td style={{ padding: "0.25rem 0.5rem" }}>{v.brand}</td>
								<td style={{ padding: "0.25rem 0.5rem" }}>{v.model}</td>
								<td style={{ padding: "0.25rem 0.5rem" }}>
									{v.registration_number}
								</td>
								<td style={{ padding: "0.25rem 0.5rem" }}>{v.year}</td>
								<td style={{ padding: "0.25rem 0.5rem" }}>{v.mileage}</td>
								<td style={{ padding: "0.25rem 0.5rem" }}>{v.country}</td>
								<td style={{ padding: "0.25rem 0.5rem" }}>{v.description}</td>
								<td style={{ padding: "0.25rem 0.5rem" }}>
									{currentUser?.role === "admin" && (
										<button onClick={() => handleDelete(v.id)}>Usuń</button>
									)}
								</td>
								<td>
									<Link to={`/pojazdy/${v.id}`}>Szczegóły</Link>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			)}
		</div>
	);
}
