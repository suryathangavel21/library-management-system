from flask import Flask, render_template

from config import Config
from database.db import db

# Import Models
from database.models import User, Book, Issue

# Import Routes
from routes.auth import auth
from routes.books import books
from routes.issue import issue
from routes.dashboard import dashboard

app = Flask(__name__)

# Load Config
app.config.from_object(Config)

# Initialize Database
db.init_app(app)

# Create Database Tables
with app.app_context():
    db.create_all()

# -------------------------
# Register Blueprints
# -------------------------

app.register_blueprint(auth)
app.register_blueprint(books)
app.register_blueprint(issue)
app.register_blueprint(dashboard)

# -------------------------
# Home
# -------------------------

@app.route("/")
def home():
    return render_template("index.html")

# -------------------------
# 404 Error
# -------------------------

@app.errorhandler(404)
def page_not_found(error):
    return {
        "success": False,
        "message": "404 - Page Not Found"
    }, 404

# -------------------------
# 500 Error
# -------------------------

@app.errorhandler(500)
def internal_server_error(error):
    return {
        "success": False,
        "message": "500 - Internal Server Error"
    }, 500

# -------------------------
# Run
# -------------------------

if __name__ == "__main__":
    app.run(
        debug=True,
        host="127.0.0.1",
        port=5000
    )