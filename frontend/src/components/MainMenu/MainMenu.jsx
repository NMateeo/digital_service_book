import styles from "./MainMenu.module.css";
import { NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export function MainMenu() {
	const [currentUser, setCurrentUser] = useState(null);
	const navigate = useNavigate();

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

	const sections = [
		{
			categoryName: "Strona główna",
			path: "/",
		},
		{
			categoryName: "Baza pojazdów",
			path: "/pojazdy",
		},
		{
			categoryName: "ASO",
			path: "/aso",
		},
	];
	const handleLogout = () => {
		localStorage.removeItem("user");
		setCurrentUser(null);
		navigate("/logowanie");
	};

	const isLoggedIn = !!currentUser;
	return (
		<ul className={styles.mainMenu}>
			{sections.map(category => {
				return (
					<li key={category.path}>
						<NavLink to={category.path}>{category.categoryName}</NavLink>
					</li>
				);
			})}
			<li className={styles.rightItem}>
				{isLoggedIn ? (
					<button onClick={handleLogout}>Wyloguj się</button>
				) : (
					<NavLink to='/logowanie'>Zaloguj</NavLink>
				)}
			</li>
		</ul>
	);
}
