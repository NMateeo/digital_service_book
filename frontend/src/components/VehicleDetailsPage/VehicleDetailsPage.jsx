import styles from "./VehicleDetailsPage.module.css";
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
	getVehicle,
	getVehicleHistory,
	addVehicleHistory,
	deleteVehicleHistory,
	confirmVehicleHistory,
} from "../../api/vehicle";
import { Wrapper } from "../Wrapper/Wrapper";
import { MainMenu } from "../MainMenu/MainMenu";

export function VehicleDetailsPage() {
	const { id } = useParams();

	const [vehicle, setVehicle] = useState(null);
	const [loadingVehicle, setLoadingVehicle] = useState(true);
	const [vehicleError, setVehicleError] = useState(null);

	const [history, setHistory] = useState([]);
	const [loadingHistory, setLoadingHistory] = useState(true);
	const [historyError, setHistoryError] = useState(null);

	const [eventDate, setEventDate] = useState("");
	const [eventMileage, setEventMileage] = useState("");
	const [eventDescription, setEventDescription] = useState("");

	const [currentUser, setCurrentUser] = useState(null);

	useEffect(() => {
		const loadVehicle = async () => {
			try {
				setLoadingVehicle(true);
				const data = await getVehicle(id);
				setVehicle(data);
			} catch (err) {
				setVehicleError(err.message);
			} finally {
				setLoadingVehicle(false);
			}
		};

		loadVehicle();
	}, [id]);

	useEffect(() => {
		const loadHistory = async () => {
			try {
				setLoadingHistory(true);
				const data = await getVehicleHistory(id);
				setHistory(data);
			} catch (err) {
				setHistoryError(err.message);
			} finally {
				setLoadingHistory(false);
			}
		};

		loadHistory();
	}, [id]);

	useEffect(() => {
		const stored = localStorage.getItem("user");
		if (stored) {
			try {
				setCurrentUser(JSON.parse(stored));
			} catch {
				setCurrentUser(null);
			}
		}
	}, []);

	const isAdmin = currentUser?.role === "admin";

	const handleAddHistory = async e => {
		e.preventDefault();
		if (!isAdmin) return;

		setHistoryError(null);

		try {
			const newEntry = await addVehicleHistory(id, {
				eventDate,
				mileage: eventMileage,
				description: eventDescription,
			});

			setHistory(prev => [newEntry, ...prev]);
			setEventDate("");
			setEventMileage("");
			setEventDescription("");
		} catch (err) {
			setHistoryError(err.message);
		}
	};

	const handleDeleteHistory = async entryId => {
		if (!isAdmin) return;
		const confirmed = window.confirm(
			"Na pewno chcesz usunąć ten wpis historii?"
		);
		if (!confirmed) return;

		setHistoryError(null);

		try {
			await deleteVehicleHistory(id, entryId);
			setHistory(prev => prev.filter(h => h.id !== entryId));
		} catch (err) {
			setHistoryError(err.message);
		}
	};

	const handleConfirmHistory = async entryId => {
		if (!isAdmin) return;

		setHistoryError(null);

		try {
			const updated = await confirmVehicleHistory(id, entryId);

			setHistory(prev =>
				prev.map(h =>
					h.id === entryId ? { ...h, confirmed: updated.confirmed } : h
				)
			);
		} catch (err) {
			setHistoryError(err.message);
		}
	};

	if (loadingVehicle) {
		return <p style={{ padding: "1rem" }}>Ładowanie pojazdu...</p>;
	}

	if (vehicleError) {
		return (
			<p style={{ padding: "1rem", color: "red" }}>Błąd: {vehicleError}</p>
		);
	}

	if (!vehicle) {
		return <p style={{ padding: "1rem" }}>Pojazd nie został znaleziony.</p>;
	}

	return (
		<div>
			<MainMenu />
			<Wrapper>
				<div className={styles.brandInfo}>
					<h1 className={styles.brandTitle}>
						{vehicle.brand} {vehicle.model}
					</h1>
					<div className={styles.line} />

					{currentUser && (
						<p>
							Zalogowano jako: {currentUser.email} (rola: {currentUser.role})
						</p>
					)}

					<p className={styles.brandText}>
						<strong>Numer rejestracyjny:</strong> {vehicle.registration_number}
					</p>
					<p className={styles.brandText}>
						<strong>Rok:</strong> {vehicle.year}
					</p>
					<p className={styles.brandText}>
						<strong>Przebieg:</strong> {vehicle.mileage} km
					</p>
					<p className={styles.brandText}>
						<strong>Kraj:</strong> {vehicle.country}
					</p>
					{vehicle.description && (
						<p>
							<strong>Opis:</strong> {vehicle.description}
						</p>
					)}

					<div className={styles.buttonReturn}>
						<Link className={styles.link} to='/pojazdy'>
							Wróć do listy pojazdów
						</Link>
					</div>
				</div>

				<div className={styles.secondLine} />

				<h2 className={styles.historyTitle}>Historia pojazdu</h2>
				{isAdmin ? (
					<form onSubmit={handleAddHistory} className={styles.detailsForm}>
						<div>
							<div className={styles.detailsFormBox}>
								<label>
									Data zdarzenia:
									<input
										className={styles.detailsInput}
										type='date'
										value={eventDate}
										onChange={e => setEventDate(e.target.value)}
										required
									/>
								</label>
							</div>
							<div className={styles.detailsFormBox}>
								<label>
									Przebieg przy zdarzeniu:
									<input
										className={styles.detailsInput}
										type='number'
										value={eventMileage}
										onChange={e => setEventMileage(e.target.value)}
									/>
								</label>
							</div>
						</div>
						<div>
							<div>
								<label>
									Opis:
									<textarea
										className={styles.detailsInput}
										value={eventDescription}
										onChange={e => setEventDescription(e.target.value)}
										required
									/>
								</label>
							</div>
							<div className={styles.detailsFormBox}>
								<button className={styles.buttonInput} type='submit'>
									Dodaj wpis do historii
								</button>

								{historyError && (
									<p style={{ color: "red", marginTop: "0.5rem" }}>
										Błąd historii: {historyError}
									</p>
								)}
							</div>
						</div>
					</form>
				) : (
					<p style={{ marginTop: "0.5rem", textAlign: 'center' }}>
						Dodawanie, usuwanie i potwierdzanie wpisów historii dostępne jest
						wyłącznie dla autoryzowanego serwisu.
					</p>
				)}

				<div className={styles.historySection}>
					{history.length === 0 ? (
						<p className={styles.emptyHistory}>Brak wpisów w historii.</p>
					) : (
						<div className={styles.tableWrapper}>
							<table className={styles.table}>
								<thead>
									<tr>
										<th>Data</th>
										<th>Przebieg</th>
										<th>Opis</th>
										<th>Status</th>
										{isAdmin && <th>Akcje</th>}
									</tr>
								</thead>
								<tbody>
									{history.map(h => (
										<tr key={h.id}>
											<td>{h.event_date.slice(0, 10)}</td>
											<td>{h.mileage ?? "-"} km</td>
											<td>{h.description}</td>
											<td>
												<span
													className={`${styles.badge} ${
														h.confirmed ? styles.badgeOk : styles.badgePending
													}`}>
													{h.confirmed
														? "Potwierdzony przez serwis"
														: "Niepotwierdzony"}
												</span>
											</td>
											{isAdmin && (
												<td className={styles.actionsCell}>
													{!h.confirmed && (
														<button
															onClick={() => handleConfirmHistory(h.id)}
															className={styles.actionButton}>
															Potwierdź
														</button>
													)}
													<button
														onClick={() => handleDeleteHistory(h.id)}
														className={`${styles.actionButton} ${styles.deleteButton}`}>
														Usuń
													</button>
												</td>
											)}
										</tr>
									))}
								</tbody>
							</table>
						</div>
					)}
				</div>
			</Wrapper>
		</div>
	);
}
