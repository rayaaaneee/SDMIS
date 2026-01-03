// micro:bit #2 - Récepteur et affichage
radio.setGroup(1)

// Afficher un indicateur au démarrage
basic.showString("M2")
basic.pause(500)
basic.clearScreen()

// Réception des messages radio
radio.onReceivedString(function (receivedString) {
    // Icône de réception
    basic.showIcon(IconNames.Yes)
    basic.pause(200)
    
    // Parser le message
    // Format attendu : "TYPE;VALEUR" ou juste "42"
    if (receivedString.includes(";")) {
        let parts = receivedString.split(";")
        let messageType = parts[0]
        let valueStr = parts[1]
        
        // Essayer de convertir en nombre
        let numValue = parseFloat(valueStr)
        
        if (!isNaN(numValue)) {
            // Afficher le nombre
            basic.showNumber(Math.round(numValue))
        } else {
            // Afficher le texte si ce n'est pas un nombre
            basic.showString(valueStr)
        }
        
        // Envoyer un ACK au PC
        radio.sendString("ACK;" + messageType + ";" + valueStr)
    } else {
        // Message simple (juste un nombre)
        let numValue = parseFloat(receivedString)
        
        if (!isNaN(numValue)) {
            basic.showNumber(Math.round(numValue))
            radio.sendString("ACK;" + receivedString)
        } else {
            basic.showString(receivedString)
            radio.sendString("ACK;TEXT")
        }
    }
})

// Boucle principale vide
basic.forever(function () {
    basic.pause(1000)
})
