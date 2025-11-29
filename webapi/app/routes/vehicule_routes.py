from flask import Blueprint, jsonify, request
from app.models import db
from app.models.vehicule import Vehicule
from datetime import datetime

vehicule_bp = Blueprint('vehicule_bp', __name__)