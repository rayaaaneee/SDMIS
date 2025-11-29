def register_routes(app):
    """Importe et enregistre tous les Blueprints de l'application."""
    
    # Import des blueprints locaux
    from .incident_routes import incident_bp
    from .vehicule_routes import vehicule_bp
    from .intervention_routes import intervention_bp
    from .system_routes import system_bp
    
    # Enregistrement avec des préfixes d'URL propres
    app.register_blueprint(incident_bp, url_prefix='/api/incidents')
    app.register_blueprint(vehicule_bp, url_prefix='/api/vehicules')
    app.register_blueprint(intervention_bp, url_prefix='/api/interventions')
    app.register_blueprint(system_bp, url_prefix='/api')