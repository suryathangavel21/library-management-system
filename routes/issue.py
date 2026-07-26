from flask import Blueprint, request, jsonify
from datetime import datetime

from database.db import db
from database.models import Book, Issue

issue = Blueprint("issue", __name__)


# ---------------------------------
# Issue Book
# ---------------------------------
@issue.route("/issue", methods=["POST"])
def issue_book():

    data = request.get_json()

    student_name = data["student_name"]
    book_id = data["book_id"]

    book = Book.query.get(book_id)

    if not book:
        return jsonify({
            "success": False,
            "message": "Book Not Found"
        })

    if book.status == "Issued":
        return jsonify({
            "success": False,
            "message": "Book Already Issued"
        })

    new_issue = Issue(
        student_name=student_name,
        book_id=book.id,
        status="Issued"
    )

    book.status = "Issued"

    db.session.add(new_issue)
    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Book Issued Successfully"
    })


# ---------------------------------
# Return Book
# ---------------------------------
@issue.route("/return/<int:book_id>", methods=["PUT"])
def return_book(book_id):

    book = Book.query.get(book_id)

    if not book:
        return jsonify({
            "success": False,
            "message": "Book Not Found"
        })

    issue_record = Issue.query.filter_by(
        book_id=book_id,
        status="Issued"
    ).first()

    if not issue_record:
        return jsonify({
            "success": False,
            "message": "No Active Issue Found"
        })

    issue_record.status = "Returned"
    issue_record.return_date = datetime.utcnow()

    book.status = "Available"

    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Book Returned Successfully"
    })


# ---------------------------------
# Issue History
# ---------------------------------
@issue.route("/issue/history", methods=["GET"])
def issue_history():

    records = Issue.query.all()

    data = []

    for item in records:

        data.append({

            "id": item.id,
            "student_name": item.student_name,
            "book_name": item.book.name,
            "issue_date": item.issue_date.strftime("%d-%m-%Y"),
            "return_date": item.return_date.strftime("%d-%m-%Y") if item.return_date else "-",
            "status": item.status

        })

    return jsonify(data)


# ---------------------------------
# Pending Books
# ---------------------------------
@issue.route("/issue/pending", methods=["GET"])
def pending_books():

    records = Issue.query.filter_by(status="Issued").all()

    data = []

    for item in records:

        data.append({

            "student_name": item.student_name,
            "book_name": item.book.name,
            "issue_date": item.issue_date.strftime("%d-%m-%Y")

        })

    return jsonify(data)