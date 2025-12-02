const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
	console.log("[REQ]", req.method, req.url);
	next();
});

const pool = new Pool({
	user: "postgres",
	host: "localhost",
	database: "service_book_db",
	password: "Mateusz123@",
	port: 5432,
});

app.get("/", (req, res) => {
	res.send("API backend działa na porcie 3000");
});

app.get("/vehicles", async (req, res) => {
	try {
		const result = await pool.query("SELECT * FROM vehicles ORDER BY id ASC");
		res.json(result.rows);
	} catch (err) {
		console.error("Błąd GET /vehicles:", err.message);
		res.status(500).send("Server error");
	}
});

app.post("/vehicles", async (req, res) => {
	const {
		brand,
		model,
		year,
		mileage,
		country,
		description,
		registrationNumber,
	} = req.body;

	console.log("BODY POST /vehicles:", req.body);

	if (
		!brand ||
		!model ||
		!year ||
		!mileage ||
		!country ||
		!registrationNumber
	) {
		return res
			.status(400)
			.json({ message: "Brakuje wymaganych danych pojazdu" });
	}

	try {
		const result = await pool.query(
			`INSERT INTO vehicles (brand, model, year, mileage, country, description, registration_number)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
			[
				brand,
				model,
				year,
				mileage,
				country,
				description || null,
				registrationNumber,
			]
		);

		res.status(201).json(result.rows[0]);
	} catch (err) {
		console.error("Błąd INSERT /vehicles:", err.message);
		res.status(500).send("Server error");
	}
});

// usuwanie pojazdów
app.delete("/vehicles/:id", async (req, res) => {
	const { id } = req.params;
	console.log("DELETE /vehicles id =", id);

	try {
		const result = await pool.query(
			"DELETE FROM vehicles WHERE id = $1 RETURNING *",
			[id]
		);

		if (result.rowCount === 0) {
			return res
				.status(404)
				.json({ message: "Pojazd o takim ID nie istnieje" });
		}

		res.json({
			message: "Pojazd usunięty",
			vehicle: result.rows[0],
		});
	} catch (err) {
		console.error("Błąd DELETE /vehicles/:id:", err.message);
		res.status(500).send("Server error");
	}
});

app.post("/auth/register", async (req, res) => {
	const { email, password } = req.body;

	if (!email || !password || password.length < 3) {
		return res
			.status(400)
			.json({ message: "Podaj e-mail i hasło (min. 3 znaki)" });
	}

	try {
		const existing = await pool.query("SELECT id FROM users WHERE email = $1", [
			email,
		]);

		if (existing.rowCount > 0) {
			return res.status(409).json({ message: "Użytkownik już istnieje" });
		}

		const result = await pool.query(
			"INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id, email, role",
			[email, password, "user"]
		);

		const user = result.rows[0];

		res.status(201).json({ user });
	} catch (err) {
		console.error("Błąd /auth/register:", err.message);
		res.status(500).json({ message: "Błąd serwera" });
	}
});

app.post("/auth/login", async (req, res) => {
	const { email, password } = req.body;

	if (!email || !password) {
		return res.status(400).json({ message: "Podaj e-mail i hasło" });
	}

	try {
		const result = await pool.query(
			"SELECT id, email, role FROM users WHERE email = $1 AND password_hash = $2",
			[email, password]
		);

		if (result.rowCount === 0) {
			return res
				.status(401)
				.json({ message: "Nieprawidłowy e-mail lub hasło" });
		}

		const user = result.rows[0];

		res.json({ user });
	} catch (err) {
		console.error("Błąd /auth/login:", err.message);
		res.status(500).json({ message: "Błąd serwera" });
	}
});

app.get("/users", async (req, res) => {
	try {
		const result = await pool.query(
			"SELECT id, email, role, created FROM users ORDER BY id ASC"
		);
		res.json(result.rows);
	} catch (err) {
		console.error("Błąd GET /users:", err.message);
		res.status(500).json({ message: "Błąd serwera przy pobieraniu users" });
	}
});

app.get("/vehicles/:id", async (req, res) => {
	const { id } = req.params;

	try {
		const result = await pool.query("SELECT * FROM vehicles WHERE id = $1", [
			id,
		]);

		if (result.rowCount === 0) {
			return res
				.status(404)
				.json({ message: "Pojazd o takim ID nie istnieje" });
		}

		res.json(result.rows[0]);
	} catch (err) {
		console.error("Błąd GET /vehicles/:id:", err.message);
		res.status(500).json({ message: "Błąd serwera" });
	}
});

app.get("/vehicles/:id/history", async (req, res) => {
	const { id } = req.params;

	try {
		const result = await pool.query(
			`SELECT id, vehicle_id, event_date, mileage, description, created_at, confirmed
		 FROM vehicle_history
		 WHERE vehicle_id = $1
		 ORDER BY event_date DESC, id DESC`,
			[id]
		);

		res.json(result.rows);
	} catch (err) {
		console.error("Błąd GET /vehicles/:id/history:", err.message);
		res.status(500).json({ message: "Błąd serwera przy pobieraniu historii" });
	}
});

// dodawnie wpisów
app.post("/vehicles/:id/history", async (req, res) => {
	const { id } = req.params;
	const { eventDate, mileage, description } = req.body;

	if (!eventDate || !description) {
		return res.status(400).json({ message: "Podaj datę zdarzenia i opis" });
	}

	try {
		const result = await pool.query(
			`INSERT INTO vehicle_history
		 (vehicle_id, event_date, mileage, description)
		 VALUES ($1, $2, $3, $4)
		 RETURNING id, vehicle_id, event_date, mileage, description, created_at, confirmed`,
			[id, eventDate, mileage || null, description]
		);

		res.status(201).json(result.rows[0]);
	} catch (err) {
		console.error("Błąd POST /vehicles/:id/history:", err.message);
		res.status(500).json({ message: "Błąd serwera przy dodawaniu wpisu" });
	}
});

app.delete("/vehicles/:vehicleId/history/:historyId", async (req, res) => {
	const { vehicleId, historyId } = req.params;

	try {
		const result = await pool.query(
			`DELETE FROM vehicle_history
		 WHERE id = $1 AND vehicle_id = $2
		 RETURNING id, vehicle_id, event_date, mileage, description, created_at, confirmed`,
			[historyId, vehicleId]
		);

		if (result.rowCount === 0) {
			return res.status(404).json({
				message: "Wpis historii nie istnieje lub nie należy do tego pojazdu",
			});
		}

		res.json({
			message: "Wpis historii usunięty",
			entry: result.rows[0],
		});
	} catch (err) {
		console.error(
			"Błąd DELETE /vehicles/:vehicleId/history/:historyId:",
			err.message
		);
		res
			.status(500)
			.json({ message: "Błąd serwera przy usuwaniu wpisu historii" });
	}
});

app.patch(
	"/vehicles/:vehicleId/history/:historyId/confirm",
	async (req, res) => {
		const { vehicleId, historyId } = req.params;

		try {
			const result = await pool.query(
				`UPDATE vehicle_history
		 SET confirmed = true
		 WHERE id = $1 AND vehicle_id = $2 AND confirmed = false
		 RETURNING id, vehicle_id, event_date, mileage, description, created_at, confirmed`,
				[historyId, vehicleId]
			);

			if (result.rowCount === 0) {
				return res.status(404).json({
					message: "Wpis historii nie istnieje lub jest już potwierdzony",
				});
			}

			res.json(result.rows[0]);
		} catch (err) {
			console.error(
				"Błąd PATCH /vehicles/:vehicleId/history/:historyId/confirm:",
				err.message
			);
			res
				.status(500)
				.json({ message: "Błąd serwera przy potwierdzaniu wpisu historii" });
		}
	}
);

app.listen(3000, () => {
	console.log("API backend działa na http://localhost:3000");
});
