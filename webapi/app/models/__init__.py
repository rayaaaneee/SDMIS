from flask_sqlalchemy import SQLAlchemy

# Initialiser la variable db sans la lier à l'application Flask
db = SQLAlchemy()

def init_app(app):
    """Initialise l'objet SQLAlchemy avec l'application Flask."""
    db.init_app(app)