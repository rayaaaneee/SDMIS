// Micro:bit #2 - Receiver avec déchiffrement XOR
// À compiler sur https://makecode.microbit.org/

radio.setGroup(1)
radio.setTransmitPower(7)
serial.setBaudRate(BaudRate.BaudRate115200)

let messageCount = 0

// Fonction de déchiffrement XOR (identique au chiffrement)
function decryptXOR(encrypted: string): string {
    let decrypted = ""
    const KEY = 90  // 0x5A (même clé que M1)
    for (let i = 0; i < encrypted.length; i++) {
        decrypted += String.fromCharCode(encrypted.charCodeAt(i) ^ KEY)
    }
    return decrypted
}

// Réception radio
radio.onReceivedString(function (encrypted) {
    if (encrypted.length > 0) {
        // Indicateur réception
        basic.showString("R")
        
        // Déchiffrement
        let decrypted = decryptXOR(encrypted)
        
        // Envoi vers PC #2
        serial.writeLine(decrypted)
        
        // Envoi ACK
        radio.sendString("ACK")
        
        // Indicateur transmission
        basic.showString("T")
        basic.pause(300)
        basic.clearScreen()
        
        // Compteur (tous les 10 messages)
        messageCount++
        if (messageCount % 10 == 0) {
            basic.showNumber(messageCount)
            basic.pause(500)
            basic.clearScreen()
        }
    }
})

// Démarrage
basic.showString("M2")
basic.showLeds(`
    . . # . .
    . # . # .
    # . # . #
    . # . # .
    . . # . .
    `)
basic.forever(function () {
    basic.pause(100)
})
