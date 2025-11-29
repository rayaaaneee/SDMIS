from flask import Blueprint, jsonify, request
from app.models import db
from app.models.intervention import Intervention
from datetime import datetime

intervention_bp = Blueprint('intervention_bp', __name__)