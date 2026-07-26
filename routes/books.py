from flask import Blueprint, request, jsonify

from database.db import db
from database.models import Book

books = Blueprint("books", __name__)


# -----------------------------
# Get All Books
# -----------------------------
@books.route("/books", methods=["GET"])
def get_books():

    all_books = Book.query.all()

    data = []

    for book in all_books:

        data.append({

            "id": book.id,
            "name": book.name,
            "author": book.author,
            "category": book.category,
            "status": book.status

        })

    return jsonify(data)


# -----------------------------
# Add Book
# -----------------------------
@books.route("/books", methods=["POST"])
def add_book():

    data = request.get_json()

    book = Book(

        name=data["name"],
        author=data["author"],
        category=data["category"],
        status="Available"

    )

    db.session.add(book)
    db.session.commit()

    return jsonify({

        "success": True,
        "message": "Book Added Successfully"

    })


# -----------------------------
# Update Book
# -----------------------------
@books.route("/books/<int:id>", methods=["PUT"])
def update_book(id):

    book = Book.query.get_or_404(id)

    data = request.get_json()

    book.name = data["name"]
    book.author = data["author"]
    book.category = data["category"]

    db.session.commit()

    return jsonify({

        "success": True,
        "message": "Book Updated Successfully"

    })


# -----------------------------
# Delete Book
# -----------------------------
@books.route("/books/<int:id>", methods=["DELETE"])
def delete_book(id):

    book = Book.query.get_or_404(id)

    db.session.delete(book)
    db.session.commit()

    return jsonify({

        "success": True,
        "message": "Book Deleted Successfully"

    })


# -----------------------------
# Search Book
# -----------------------------
@books.route("/books/search")
def search_book():

    keyword = request.args.get("q", "")

    result = Book.query.filter(

        Book.name.contains(keyword)

    ).all()

    data = []

    for book in result:

        data.append({

            "id": book.id,
            "name": book.name,
            "author": book.author,
            "category": book.category,
            "status": book.status

        })

    return jsonify(data)