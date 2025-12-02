import styles from "./RegisterPage.module.css";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MainMenu } from "../MainMenu/MainMenu";
import { Wrapper } from "../Wrapper/Wrapper";

const API_URL = "http://localhost:3000";

export function RegisterPage() {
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
			const res = await fetch(`${API_URL}/auth/register`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ email, password }),
			});

			const data = await res.json().catch(() => ({}));

			if (!res.ok) {
				throw new Error(data.message || "Nie udało się zarejestrować");
			}

			setInfo(`Utworzono konto: ${data.user.email}`);

			navigate("/logowanie");
		} catch (err) {
			setError(err.message);
		}
	};

	return (
		<>
			<MainMenu />
			<Wrapper>
				<div className={styles.registrationPage}>
					<h1>Rejestracja</h1>
					<div className={styles.registrationBlock}>
						<form onSubmit={handleSubmit}>
							<div className={styles.input}>
								<label>
									E-mail:
									<input
										type='email'
										value={email}
										onChange={e => setEmail(e.target.value)}
										required
									/>
								</label>
							</div>

							<div className={styles.input}>
								<label>
									Hasło:
									<input
										type='password'
										value={password}
										onChange={e => setPassword(e.target.value)}
										required
									/>
								</label>
							</div>

							<button type='submit'>Zarejestruj</button>
						</form>
					</div>

					{error && <p style={{ color: "red" }}>Błąd: {error}</p>}
					{info && <p style={{ color: "green" }}>{info}</p>}

					<p style={{ marginTop: "1rem" }}>
						Masz już konto? <Link to='/logowanie'>Zaloguj się</Link>
					</p>
				</div>
			</Wrapper>
		</>
	);
}
