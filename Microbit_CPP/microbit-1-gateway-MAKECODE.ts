// Micro:bit #1 - Gateway avec chiffrement XOR
// À compiler sur https://makecode.microbit.org/

radio.setGroup(1)
radio.setTransmitPower(7)
serial.setBaudRate(BaudRate.BaudRate115200)

// Fonction de chiffrement XOR
function encryptXOR(data: string): string {
    let encrypted = ""
    const KEY = 90  // 0x5A
    for (let i = 0; i < data.length; i++) {
        encrypted += String.fromCharCode(data.charCodeAt(i) ^ KEY)
    }
    return encrypted
}

// Réception série
serial.onDataReceived(serial.delimiters(Delimiters.NewLine), function () {
    let received = serial.readUntil(serial.delimiters(Delimiters.NewLine))
    
    if (received.length > 0) {
        // Indicateur réception
        basic.showString("R")
        
        // Chiffrement
        let encrypted = encryptXOR(received)
        
        // Envoi radio
        radio.sendString(encrypted)
        
        // Indicateur transmission
        basic.showString("T")
        basic.pause(300)
        basic.clearScreen()
        
        // Debug série (optionnel)
        serial.writeLine("SENT: " + received)
    }
})

// Démarrage
basic.showString("M1")
basic.showLeds(`
    # . . . #
    . # . # .
    . . # . .
    . # . # .
    # . . . #
    `)
basic.forever(function () {
    basic.pause(100)
})
