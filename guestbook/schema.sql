CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY, name TEXT NOT NULL, message TEXT NOT NULL, password_hash TEXT, salt TEXT, avatar TEXT);
