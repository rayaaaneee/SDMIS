from app.app import app

#app = create_app()

if __name__ == "__main__":
    print("Démarrage du serveur Flask...")
    print(app.url_map)
    # debug=True pour le dev, à désactiver en prod
    app.run(host='0.0.0.0', port=5000, debug=True)
