from flask import Flask, g
from flask_sqlalchemy import SQLAlchemy
from app.auth import requires_auth
from app.models import db
from app.config import Config
from app.routes import register_routes

app = Flask(__name__)
app.config.from_object(Config)

#Database connection initialisation
db.init_app(app)

#Use routes define in routes
register_routes(app)