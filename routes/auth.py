from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash

from database.db import db
from database.models import User

auth = Blueprint("auth", __name__)


# --------------------------
# Register Admin
# --------------------------

@auth.route("/register", methods=["POST"])
def register():

    data = request.get_json()

    username = data["username"]
    password = data["password"]

    user = User.query.filter_by(username=username).first()

    if user:
        return jsonify({
            "success": False,
            "message": "Username already exists"
        })

    new_user = User(
        username=username,
        password=generate_password_hash(password)
    )

    db.session.add(new_user)
    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Admin Registered Successfully"
    })


# --------------------------
# Login
# --------------------------

@auth.route("/login", methods=["POST"])
def login():

    data = request.get_json()

    username = data["username"]
    password = data["password"]

    user = User.query.filter_by(username=username).first()

    if user and check_password_hash(user.password, password):

        return jsonify({
            "success": True,
            "message": "Login Successful"
        })

    return jsonify({
        "success": False,
        "message": "Invalid Username or Password"
    })