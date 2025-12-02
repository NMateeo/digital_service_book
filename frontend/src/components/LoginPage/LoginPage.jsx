import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Wrapper } from "../Wrapper/Wrapper";
import { MainMenu } from "../MainMenu/MainMenu";
import styles from "./LoginPage.module.css";

const API_URL = "http://localhost:3000";

export function LoginPage() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState(null);
	const [info, setInfo] = useState(null);

	const navigate = useNavigate();

	const handleSubmit = async e => {
		e.preventDefault();
		setError(null);
		setInfo(null);

		try {
			const res = await fetch(`${API_URL}/auth/login`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ email, password }),
			});

			const data = await res.json().catch(() => ({}));

			if (!res.ok) {
				throw new Error(data.message || "Nie udało się zalogować");
			}
			
			localStorage.setItem("user", JSON.stringify(data.user));
			setInfo(`Zalogowano jako ${data.user.email} (${data.user.role})`);
			navigate("/");
		} catch (err) {
			setError(err.message);
		}
	};

	return (
		<>
			<MainMenu />
			<Wrapper>
				<div className={styles.loginPage}>
					<h1>Logowanie</h1>
					<p>
						Do logowania do systemu uprawnieni są wyłącznie pracownicy Wydziału
						Komunikacji oraz Autoryzowane Serwisy.
					</p>
					<div className={styles.loginBlock}>
						<form onSubmit={handleSubmit}>
							<div className={styles.input}>
								<label>
									E-mail
									<input
										className={styles.value}
										type='email'
										value={email}
										onChange={e => setEmail(e.target.value)}
										required
									/>
								</label>
							</div>

							<div className={styles.input}>
								<label>
									Hasło
									<br />
									<input
										className={styles.value}
										type='password'
										value={password}
										onChange={e => setPassword(e.target.value)}
										required
									/>
								</label>
							</div>
							<div className={styles.submit}>
								<button type='submit'>Zaloguj</button>
							</div>
						</form>

						{error && <p style={{ color: "red" }}>Błąd: {error}</p>}
						{info && <p style={{ color: "green" }}>{info}</p>}

						<p style={{ marginTop: "1rem" }}>
							Nie masz konta? <Link className={styles.registration} to='/rejestracja'>Zarejestruj się</Link>
						</p>
					</div>
				</div>
			</Wrapper>
		</>
	);
}
