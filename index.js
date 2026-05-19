// global variables to track game state
let gameActive = false;
let tries = 0;
let pairsLeft = 0;
let pairsMatched = 0;
let totalPairs = 0;
let seconds = 0;
let timerInterval = null;
let poweruptime = 0;

// event listener for the start button
$("#start").on("click", () => {
  const difficulty = document.getElementById("difficulty");
  difficulty.innerHTML = `
    <button id="easy">Easy</button>
    <button id="medium">Medium</button>
    <button id="hard">Hard</button>
    <button id="reset">Reset</button>
  `
  $("#easy").on("click", () => { if (!gameActive) 
  { gameActive = true; 
    poweruptime = 2;
    seconds = 20;
    startGame(3); 
    $("#difficulty button").removeClass("active")
    $("#easy").addClass("active"); 
  }})

  $("#medium").on("click", () => { if (!gameActive) { 
    gameActive = true;
    poweruptime = 5;
    seconds = 60; 
    startGame(8); 
    $("#difficulty button").removeClass("active")
    $("#medium").addClass("active"); 
    
  }})

  $("#hard").on("click", () => { if (!gameActive) { 
    gameActive = true;
    poweruptime = 7;
    seconds = 150; 
    startGame(18); 
    $("#difficulty button").removeClass("active")
    $("#hard").addClass("active"); 
    
  }}) 
  $("#reset").on("click", () => { 
    if (gameActive) { gameActive = false; } 
    $("#difficulty button").removeClass("active")
    $(".win_message", ).remove()
    $(".lose_message", ).remove()
    $("#time").text("...")
    $("#tries").text("...")
    $("#pairs").text("...")
    $("#matched").text("...")
    $("#total").text("...")

    const board = document.getElementById("game_grid");
    board.innerHTML = "";
    board.style.gridTemplateColumns = `repeat(3, 120px)`;
    board.style.gridTemplateRows = `repeat(2, 120px)`;

    tries = 0;
    pairsLeft = 0;
    pairsMatched = 0;
    totalPairs = 0;
    seconds = 0;
    stopTimer();
  })
})



// function to start the game
async function startGame(difficulty) {
  let numCards = difficulty * 2
  const columns = {
    3:  { cols: 3, rows: 2 },  
    8:  { cols: 4, rows: 4 }, 
    18: { cols: 9, rows: 4 }
  }
  let cards = []

  for (let i = 0; i < numCards / 2; i++) {
    let random = Math.floor(Math.random() * 100);  
    let response = await fetch(`https://pokeapi.co/api/v2/pokemon?offset=${random}&limit=1`);  
    let data = await response.json();
    let pokemonResponse = await fetch(data.results[0].url);  
    let pokemonData = await pokemonResponse.json();
    cards.push(pokemonData.sprites.front_default)  
    cards.push(pokemonData.sprites.front_default)
  }

  cards.sort(() => Math.random() - 0.5)

  const board = document.getElementById("game_grid");
  board.innerHTML = "";
  board.style.gridTemplateColumns = `repeat(${columns[difficulty].cols}, 120px)`;
  board.style.gridTemplateRows = `repeat(${columns[difficulty].rows}, 120px)`;
  for (let i = 0; i < cards.length; i++) {
    const card = `
      <div class="card">
        <img class="front_face" id="card${i}" src="${cards[i]}" alt="">
        <img class="back_face" src="back.webp" alt="">
      </div>
    `
    board.innerHTML += card;
  }

  const stats = document.getElementById("stats");
  stats.innerHTML = `
    Tries: <span id="tries">0</span> 
    Pairs left: <span id="pairs">${numCards / 2}</span>
    Pairs Matched: <span id="matched">0</span> 
    Total Pairs: <span id="total">${numCards / 2}</span>
  `
  pairsLeft = numCards / 2;
  totalPairs = numCards / 2;

  startTimer()
  setup()
}

// function to set up event listeners for the cards
function setup () {
  let firstCard = undefined
  let secondCard = undefined
  let locked = false
  $(".card").on(("click"), function () {

    if (locked) { 
      return; 
    }

    if (firstCard === $(this).find(".front_face")[0]) {
      return;
    }

    $(this).toggleClass("flip");

    // if no card is flipped, set the first card
    if (!firstCard)
      firstCard = $(this).find(".front_face")[0]
    else {
      secondCard = $(this).find(".front_face")[0]
      console.log(firstCard, secondCard);
      locked = true;
      
      // check if the cards match
      if (firstCard.src == secondCard.src) {
        console.log("match")
        $(`#${firstCard.id}`).parent().off("click")
        $(`#${secondCard.id}`).parent().off("click")
        firstCard = undefined
        secondCard = undefined
        locked = false;
        seconds += poweruptime;
        tries++;
        $("#tries").text(tries);
        pairsLeft--;
        pairsMatched++;
        $("#pairs").text(pairsLeft);
        $("#matched").text(pairsMatched);

        if (pairsLeft == 0) {
          stopTimer();
          gameWin();
        }
      } else {
        console.log("no match")
        setTimeout(() => {
          $(`#${firstCard.id}`).parent().toggleClass("flip")
          $(`#${secondCard.id}`).parent().toggleClass("flip")
          firstCard = undefined
          secondCard = undefined
          locked = false;
          tries++;
          $("#tries").text(tries);
        }, 1000)
      } 
    }
  });
}

function startTimer() {
  clearInterval(timerInterval) 
  timerInterval = setInterval(() => {
    seconds--
    const mins = Math.floor(seconds / 60).toString().padStart(2, "0")
    const secs = (seconds % 60).toString().padStart(2, "0")
    $("#time").text(`${mins}:${secs}`)
    if (seconds <= 0) {
      stopTimer();
      gameLose();
    }
  }, 1000)
}

function stopTimer() {
  clearInterval(timerInterval)
}

function gameWin() {
  const grid = document.getElementById("game_grid")
  grid.innerHTML = ""
  grid.insertAdjacentHTML("afterend", `
    <div class="win_message">
      <h2>You win! 🎉</h2>
      <p>Tries: ${tries}</p>
      <p>Time Left: ${$("#timer").text()}</p>
    </div>
  `)
}

function gameLose() {
  const grid = document.getElementById("game_grid")
  grid.innerHTML = ""
  grid.insertAdjacentHTML("afterend", `
    <div class="lose_message">
      <h2>You lose! 😢</h2>
      <p>Tries: ${tries}</p>
      <p>Time Left: ${$("#timer").text()}</p>
    </div>
  `)
}

const savedTheme = localStorage.getItem("theme") || "dark"
$("html").attr("data-theme", savedTheme)
updateThemeButton(savedTheme)

$("#theme_toggle").on("click", () => {
  const current = $("html").attr("data-theme")
  const next = current === "dark" ? "neon" : "dark"
  $("html").attr("data-theme", next)
  localStorage.setItem("theme", next)  /
  updateThemeButton(next)
})

function updateThemeButton(theme) {
  $("#theme_toggle").text(theme === "dark" ? "🕹️" : "🌙")
}