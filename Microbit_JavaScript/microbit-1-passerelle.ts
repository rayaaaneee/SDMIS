// micro:bit #1 - Passerelle série ↔ radio
radio.setGroup(1)
serial.setBaudRate(BaudRate.BaudRate115200)

// Afficher un indicateur au démarrage
basic.showString("M1")
basic.pause(500)
basic.clearScreen()

// Réception depuis le PC (série USB)
serial.onDataReceived(serial.delimiters(Delimiters.NewLine), function () {
    let receivedData = serial.readUntil(serial.delimiters(Delimiters.NewLine))
    
    // Afficher la donnée reçue sur l'écran LED
    if (receivedData.includes(";")) {
        // Si format "TYPE;VALEUR", extraire la valeur
        let parts = receivedData.split(";")
        let value = parseFloat(parts[1])
        if (!isNaN(value)) {
            basic.showNumber(Math.round(value))
        } else {
            basic.showString(parts[1])
        }
    } else {
        // Sinon afficher directement
        let numValue = parseFloat(receivedData)
        if (!isNaN(numValue)) {
            basic.showNumber(Math.round(numValue))
        } else {
            basic.showString(receivedData)
        }
    }
    
    // Relayer vers micro:bit #2 via radio
    radio.sendString(receivedData)
    
    // Pause courte avant d'effacer (pour laisser voir la valeur)
    basic.pause(500)
    basic.clearScreen()
})

// Réception depuis micro:bit #2 (radio)
radio.onReceivedString(function (receivedString) {
    // Afficher brièvement qu'on reçoit du radio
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
