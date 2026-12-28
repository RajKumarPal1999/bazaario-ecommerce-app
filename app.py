import os, sqlite3, secrets
from flask import Flask, g, jsonify, render_template, request, session
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
app.config.update(SECRET_KEY=os.environ.get("SECRET_KEY") or secrets.token_hex(32),
                  SESSION_COOKIE_SAMESITE="Lax")
DB = os.environ.get("DB_PATH", os.path.join(os.path.dirname(os.path.abspath(__file__)), "shop.db"))

def db():
    if "db" not in g:
        g.db = sqlite3.connect(DB)
        g.db.row_factory = sqlite3.Row
    return g.db

@app.teardown_appcontext
def close(_):
    if "db" in g: g.db.close()

def init_db():
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "database.sql")
    with open(path, encoding="utf-8") as f, sqlite3.connect(DB) as con:
        con.executescript(f.read())

def error(msg, code=400):
    return jsonify(error=msg), code

def body():
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}

@app.get("/")
def home():
    return render_template("index.html")

@app.get("/api/products")
def products():
    return jsonify([dict(r) for r in db().execute("SELECT * FROM products")])

@app.get("/api/me")
def me():
    return jsonify(email=session.get("email"))

@app.post("/api/<any(register,login):action>")
def auth(action):
    d = body()
    email, pw = str(d.get("email", "")).strip().lower(), str(d.get("password", ""))
    if "@" not in email or len(pw) < 6:
        return error("Enter a valid email and a password of 6+ characters.")
    if action == "register":
        try:
            with db():
                db().execute("INSERT INTO users(email,password) VALUES(?,?)",
                             (email, generate_password_hash(pw)))
        except sqlite3.IntegrityError:
            return error("That email is already registered. Log in instead.")
    user = db().execute("SELECT * FROM users WHERE email=?", (email,)).fetchone()
    if not user or not check_password_hash(user["password"], pw):
        return error("Wrong email or password.", 401)
    session.update(user_id=user["id"], email=email)
    return jsonify(email=email)

@app.post("/api/logout")
def logout():
    session.clear()
    return jsonify(ok=True)

@app.post("/api/orders")
def place_order():
    if "user_id" not in session: return error("Log in to place your order.", 401)
    d = body()
    address, items = str(d.get("address", "")).strip(), d.get("items")
    if len(address) < 10: return error("Enter your full delivery address.")
    if not isinstance(items, list) or not items: return error("Your cart is empty.")
    con, total, lines = db(), 0, []
    try:
        with con:  # one transaction: all items succeed or none do
            for it in items:
                pid, qty = int(it["id"]), int(it["qty"])
                if qty < 1: raise ValueError("Invalid quantity.")
                cur = con.execute("UPDATE products SET stock=stock-? WHERE id=? AND stock>=?", (qty, pid, qty))
                if cur.rowcount != 1: raise ValueError("Not enough stock for an item in your cart.")
                price = con.execute("SELECT price FROM products WHERE id=?", (pid,)).fetchone()[0]
                total += price * qty  # price comes from the database, never the browser
                lines.append((pid, qty, price))
            oid = con.execute("INSERT INTO orders(user_id,address,total) VALUES(?,?,?)",
                              (session["user_id"], address, total)).lastrowid
            con.executemany("INSERT INTO order_items VALUES(?,?,?,?)", [(oid, *l) for l in lines])
    except (ValueError, KeyError, TypeError, OverflowError):
        return error("Could not place the order. Check item quantities and stock.")
    return jsonify(order_id=oid, total=total)

@app.get("/api/orders")
def my_orders():
    if "user_id" not in session: return error("Log in to see your orders.", 401)
    rows = db().execute("SELECT id,total,created FROM orders WHERE user_id=? ORDER BY id DESC",
                        (session["user_id"],))
    return jsonify([dict(r) for r in rows])

init_db()
if __name__ == "__main__":
    app.run(debug=os.environ.get("FLASK_DEBUG") == "1")
