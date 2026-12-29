# Bazaario

A small e-commerce website built with HTML, CSS, JavaScript, Python (Flask) and SQLite, run with Docker.

![Home page](screenshots/home.png.png)

## Features
- Product listing with search and category filters
- Shopping cart saved in the browser
- Sign-up and login with hashed passwords
- Cash-on-delivery orders with server-side price and stock checks
- Order history

| Cart | Orders |
|---|---|
| ![Cart](screenshots/cart.png.png) | ![Orders](screenshots/orders.png.png) |

## Tech stack
| Part | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, Flask |
| Database | SQLite |
| Deployment | Docker Compose, Nginx |

## Project structure
    shop/
    ├── app.py              Backend and API
    ├── database.sql        Tables and sample products
    ├── requirements.txt    Python packages
    ├── Dockerfile          Builds the app image
    ├── compose.yaml        Defines the services, network and volume
    ├── nginx/default.conf  Nginx configuration
    ├── templates/          HTML page
    ├── static/             CSS, JavaScript and images
    └── screenshots/        Images used in this README

## Run with Docker
Requires Git, Docker and Docker Compose.

    git clone https://github.com/YOUR_USERNAME/bazaario.git
    cd bazaario
    docker compose up -d --build

Open the server's address in a browser, using the port set in `compose.yaml`.

    docker compose logs -f     # view logs
    docker compose down        # stop and remove containers (named volumes are kept)

Do not add `-v` to `down` unless you want to delete the volumes and their data.

## Run without Docker
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
    python app.py

Open http://127.0.0.1:5000.

## API
| Method | Path | Purpose |
|---|---|---|
| GET | /api/products | List products |
| GET | /api/me | Current user |
| POST | /api/register | Create an account |
| POST | /api/login | Log in |
| POST | /api/logout | Log out |
| POST | /api/orders | Place an order (login required) |
| GET | /api/orders | Order history (login required) |

## Before real use
Set a fixed `SECRET_KEY`, serve over HTTPS and back up the database. There is no online payment or admin panel.

## Credits
Product images appear to be from Google's Noto Emoji; check its license before reuse.
