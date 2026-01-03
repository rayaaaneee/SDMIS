// micro:bit #1 - Version DEBUG - Affichage simplifié
radio.setGroup(1)
serial.setBaudRate(BaudRate.BaudRate115200)

// Afficher un indicateur au démarrage
basic.showString("M1")
basic.pause(1000)
basic.clearScreen()

// Réception depuis le PC (série USB)
serial.onDataReceived(serial.delimiters(Delimiters.NewLine), function () {
    let receivedData = serial.readUntil(serial.delimiters(Delimiters.NewLine))
    
    // Parser et afficher selon le format
    if (receivedData.includes(";")) {
        // Format "TYPE;VALEUR" - extraire la valeur après le ;
        let parts = receivedData.split(";")
        if (parts.length >= 2) {
            let valueStr = parts[1]
            let numValue = parseFloat(valueStr)
            
            if (!isNaN(numValue)) {
                // Afficher le nombre
                basic.showNumber(Math.round(numValue))
            } else {
                // Afficher le texte
                basic.showString(valueStr)
            }
        }
    } else {
        // Format simple - juste un nombre
        let numValue = parseFloat(receivedData)
        
        if (!isNaN(numValue)) {
            basic.showNumber(Math.round(numValue))
        } else {
            basic.showString(receivedData)
        }
    }
    
    // Relayer vers micro:bit #2 via radio
    radio.sendString(receivedData)
    
    // Attendre 1 seconde avant d'effacer (pour bien voir la valeur)
    basic.pause(1000)
    basic.clearScreen()
})

// Réception depuis micro:bit #2 (radio)
radio.onReceivedString(function (receivedString) {
    // Afficher un carré pour indiquer réception radio
    basic.showIcon(IconNames.SmallSquare)
    
    // Relayer vers le PC via série
    serial.writeLine(receivedString)
    
    basic.pause(100)
    basic.clearScreen()
})

// Boucle principale vide
basic.forever(function () {
    basic.pause(1000)
})
