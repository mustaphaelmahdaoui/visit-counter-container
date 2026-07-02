const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const VISITS_FILE = path.join(__dirname, "visits.json");

function initializeVisitsFile() {
    if (!fs.existsSync(VISITS_FILE)) {
        fs.writeFileSync(
            VISITS_FILE,
            JSON.stringify({ count: 0 }, null, 2),
            "utf8"
        );
    }
}

function readVisits() {
    initializeVisitsFile();

    try {
        const content = fs.readFileSync(VISITS_FILE, "utf8");
        const data = JSON.parse(content);

        if (Number.isInteger(data.count) && data.count >= 0) {
            return data.count;
        }

        return 0;
    } catch (error) {
        console.error("Erreur de lecture du compteur :", error.message);
        return 0;
    }
}

function writeVisits(count) {
    fs.writeFileSync(
        VISITS_FILE,
        JSON.stringify({ count }, null, 2),
        "utf8"
    );
}

app.get("/", (request, response) => {
    const count = readVisits() + 1;

    try {
        writeVisits(count);
    } catch (error) {
        console.error("Erreur d'enregistrement :", error.message);
    }

    response.status(200).send(`
        <!DOCTYPE html>
        <html lang="fr">
        <head>
            <meta charset="UTF-8">
            <meta
                name="viewport"
                content="width=device-width, initial-scale=1.0"
            >

            <title>Compteur de visites - TP2</title>

            <style>
                * {
                    box-sizing: border-box;
                }

                body {
                    min-height: 100vh;
                    margin: 0;
                    padding: 24px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-family: Arial, Helvetica, sans-serif;
                    background:
                        radial-gradient(
                            circle at top left,
                            #dbeafe,
                            transparent 40%
                        ),
                        linear-gradient(135deg, #eff6ff, #f8fafc);
                    color: #0f172a;
                }

                .card {
                    width: min(100%, 620px);
                    padding: 48px 32px;
                    text-align: center;
                    background: rgba(255, 255, 255, 0.92);
                    border-radius: 28px;
                    box-shadow: 0 24px 70px rgba(15, 23, 42, 0.14);
                    backdrop-filter: blur(16px);
                }

                .badge {
                    display: inline-flex;
                    padding: 9px 16px;
                    margin-bottom: 20px;
                    border-radius: 999px;
                    background: #dbeafe;
                    color: #1d4ed8;
                    font-size: 14px;
                    font-weight: 700;
                }

                h1 {
                    margin: 0 0 14px;
                    font-size: clamp(30px, 6vw, 48px);
                }

                .description {
                    margin: 0 auto 32px;
                    max-width: 480px;
                    color: #475569;
                    font-size: 17px;
                    line-height: 1.7;
                }

                .counter {
                    margin: 0;
                    font-size: clamp(72px, 18vw, 118px);
                    line-height: 1;
                    font-weight: 800;
                    color: #2563eb;
                }

                .label {
                    margin-top: 14px;
                    color: #64748b;
                    font-size: 16px;
                }

                .status {
                    margin-top: 34px;
                    padding: 14px 18px;
                    border-radius: 16px;
                    background: #ecfdf5;
                    color: #047857;
                    font-size: 14px;
                    font-weight: 700;
                }

                footer {
                    margin-top: 26px;
                    color: #94a3b8;
                    font-size: 13px;
                }
            </style>
        </head>

        <body>
            <main class="card">
                <div class="badge">TP2 — Docker, GitHub Actions et Azure</div>

                <h1>Compteur de visites</h1>

                <p class="description">
                    Application Node.js conteneurisée avec Docker et
                    déployée automatiquement sur Azure Cloud.
                </p>

                <p class="counter">${count}</p>
                <p class="label">visite${count > 1 ? "s" : ""}</p>

                <div class="status">
                    Application opérationnelle sur le port ${PORT}
                </div>

                <footer>
                    Réalisé par Mustapha El Mahdaoui
                </footer>
            </main>
        </body>
        </html>
    `);
});

app.get("/health", (request, response) => {
    response.status(200).json({
        status: "ok",
        application: "visit-counter-container",
        port: PORT
    });
});

app.use((request, response) => {
    response.status(404).json({
        error: "Route introuvable"
    });
});

app.listen(PORT, HOST, () => {
    console.log(`Application démarrée sur http://${HOST}:${PORT}`);
});