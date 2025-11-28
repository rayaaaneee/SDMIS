from app import create_app

app = create_app()

if __name__ == "__main__":
    # debug=True pour le dev, à désactiver en prod
    app.run(host="0.0.0.0", port=5000, debug=True)
