from flask import Blueprint, jsonify
from database.models import Book, Issue

dashboard = Blueprint("dashboard", __name__)


# ------------------------------------
# Dashboard Statistics
# ------------------------------------
@dashboard.route("/dashboard", methods=["GET"])
def dashboard_data():

    total_books = Book.query.count()

    available_books = Book.query.filter_by(
        status="Available"
    ).count()

    issued_books = Book.query.filter_by(
        status="Issued"
    ).count()

    total_students = (
        Issue.query.with_entities(Issue.student_name)
        .distinct()
        .count()
    )

    fine_collection = 0

    return jsonify({

        "total_books": total_books,

        "available_books": available_books,

        "issued_books": issued_books,

        "students": total_students,

        "fine": fine_collection

    })