///////////////////////////////////// SNOW EFFECTS ////////////////////////////////////////
const snow = document.getElementById("snow");

if (snow) {
    const numberOfSnowflakes = 150;

    for (let i = 0; i < numberOfSnowflakes; i++) {
        const snowflake = document.createElement("div");

        snowflake.classList.add("snowflake");
        snowflake.textContent = "❄";
        snowflake.style.left = `${Math.random() * 120 - 10}vw`;
        snowflake.style.fontSize = `${Math.random() * 1.5 + 1}rem`;
        snowflake.style.setProperty("--blur", `${Math.random() * 1.5}px`);
        snowflake.style.setProperty("--fall-duration", `${Math.random() * 10 + 10}s`);
        snowflake.style.setProperty("--fall-delay", `${Math.random() * -15}s`);
        snowflake.style.setProperty("--flicker-duration", `${Math.random() * 2 + 2}s`);
        snowflake.style.setProperty("--flicker-delay", `${Math.random() * -4}s`);
        snow.appendChild(snowflake);
    }
}

///////////////////////////////////// GAME ////////////////////////////////////////
const game = document.getElementById("game")
const player = document.getElementById("player")
const scorebar = document.getElementById("scorebar")
const healthbar = document.getElementById("healthbar")
const startGameOverScreen = document.getElementById("startGameOverScreen")
const score = document.getElementById("score")

let playerX = window.innerWidth / 2
let spawnItemTime = 1000
let playerHealth = 3
let playerScore = 0
let gameSpeed = 0.25
let isBoosterOn = false
let boosterMultiplier = 1
let boosterTimeout = null
let itemIntervals = []
let timer = null

game.addEventListener("touchmove", (event) => {
    playerX = event.touches[0].clientX

    const maxX = game.offsetWidth - player.offsetWidth / 2
    let x = playerX - player.offsetWidth / 2

    if (x < -player.offsetWidth / 4) x = -player.offsetWidth / 64
    if (x > maxX) x = maxX

    player.style.left = x + "px"
})

function spawnItem() {
    let randomNumber = Math.ceil(Math.random() * 15)
    const item = document.createElement("div")

    if(!isBoosterOn) {
        if(randomNumber == 1 || randomNumber == 2) {
            item.classList.add("lose")
        }
        else if(randomNumber == 3 || randomNumber == 4) {
            item.classList.add("double")
        }
        else if(randomNumber == 5 || randomNumber == 6) {
            item.classList.add("booster")
        }
        else if(randomNumber == 7 || randomNumber == 8) {
            item.classList.add("heal")
        }
        else {
            item.classList.add("item")
        }
    }
    else {
        randomNumber = 15
        item.classList.add("item")
    }

    item.style.left = Math.random() * (game.offsetWidth - 50) + "px"
    item.style.top = "-50px"

    gameSpeed += 0.01
    console.log(gameSpeed)

    game.appendChild(item)
    moveItem(item, randomNumber)
}

function moveItem(item, i) {
    let y = -50

    const interval = setInterval(() => {
        switch (i) {
            case 1:
            case 2:
                y += 10
                break;
            case 3:
            case 4:
                y += 12.5
                break;
            case 5:
            case 6:
                y += 17.5
                break;
            case 7:
            case 8:
                y += 15
                break;
            case 9:
            case 10:
            case 11:
            case 12:
                y += 5
                break;
            default:
                y += 7.5
                break;
        }

        y += (5 * gameSpeed * boosterMultiplier)
        item.style.top = y + "px"

        const itemRect = item.getBoundingClientRect()
        const playerRect = player.getBoundingClientRect()

        const hitbox = {
            left: playerRect.left + 25,
            right: playerRect.right - 25,
            top: playerRect.top + 25,
            bottom: playerRect.bottom - 10
        }

        if(itemRect.left < hitbox.right &&
            itemRect.right > hitbox.left &&
            itemRect.top < hitbox.bottom &&
            itemRect.bottom > hitbox.top
        ) {
            item.remove()
            clearInterval(interval)
            collectedItem(i)
        }

        if(y > game.offsetHeight && i != 1 && i != 2) {
            item.remove()
            clearInterval(interval)
            lostItem()
        }

        if(!item.isConnected) {
            clearInterval(interval)
        }
    }, 20)

    itemIntervals.push(interval)
}

function collectedItem(i) {
    if(i == 1 || i == 2) {
        lostItem()
        checkScore()
    }
    else if(i == 3 || i == 4) {
        playerScore += 2
        checkScore()
    }
    else if(i == 5 || i == 6) {
        booster()
        checkScore()
    }
    else if(i == 7 || i == 8) {
        if(playerHealth < 3) {
            playerHealth++
        }
        checkScore()
    }
    else {
        playerScore++
        checkScore()
    }

    checkHealth()
}

function lostItem() {
    playerHealth--

    if(playerScore > 0) {
        playerScore--
    }

    checkHealth()
    checkScore()

    if(playerHealth <= 0) {
        gameOver()
    }
}

function booster() {
    clearInterval(timer)
    clearTimeout(boosterTimeout)

    spawnItemTime = 250
    boosterMultiplier = 5
    isBoosterOn = true
    game.classList.add("rage")

    timer = setInterval(spawnItem, spawnItemTime)

    boosterTimeout = setTimeout(() => {
        clearInterval(timer)
        spawnItemTime = 1000
        boosterMultiplier = 1
        isBoosterOn = false
        game.classList.remove("rage")
        timer = setInterval(spawnItem, spawnItemTime)
    }, 5000)
}

function gameOver() {
    clearInterval(timer)
    clearTimeout(boosterTimeout)

    itemIntervals.forEach(interval => clearInterval(interval))
    itemIntervals = []

    document.querySelectorAll(".item, .lose, .double, .booster, .heal").forEach(item => {item.remove()})

    game.classList.remove("rage")
    score.innerHTML = '🎅' + playerScore

    spawnItemTime = 1000
    gameSpeed = 0.25
    boosterMultiplier = 1
    isBoosterOn = false
    playerHealth = 3
    playerScore = 0

    checkHealth()
    checkScore()
    startScreen()
}

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
}

function checkHealth() {
    if(playerHealth == 3) {
        healthbar.innerHTML = '💖💖💖'
    }
    else if(playerHealth == 2) {
        healthbar.innerHTML = '💖💖'
    }
    else if(playerHealth == 1) {
        healthbar.innerHTML = '💖'
    }
    else {
        healthbar.innerHTML = ''
    }
}

function checkScore() {
    scorebar.innerHTML = '🎅' + playerScore
}

function startScreen() {
    startGameOverScreen.style.display = 'block'
}

function startGame() {
    timer = setInterval(spawnItem, spawnItemTime)
    startGameOverScreen.style.display = 'none'
}