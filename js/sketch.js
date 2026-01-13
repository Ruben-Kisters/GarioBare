let state = "MENU";
let stage = 1;
let lives = 3; // Start met 3 levens
let highscore = 0;
let difficulty = "";
let baseTime = 5;
let timer = 0;
let gameType = "";
let instruction = "";
let gameActive = false;

let bossCounter = 0;
let totalBossGames = 3; 

let musicAction, musicBoss1, musicBoss2, musicBoss3;
let currentMusic;

let target = { x: 0, y: 0, r: 50, speed: 0, letter: "" };
let items = [];

function preload() {
  musicAction = loadSound('assets/action.mp3');
  musicBoss1 = loadSound('assets/boss music 1.wav');
  musicBoss2 = loadSound('assets/boss music 2.wav');
  musicBoss3 = loadSound('assets/boss music 3.wav');
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  textAlign(CENTER, CENTER);
  rectMode(CENTER);
  highscore = getItem('warioHighscore') || 0;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function draw() {
  background(220);

  if (state === "MENU") {
    drawMenu();
  } else if (state === "PLAYING") {
    runGame();
    drawUI();
  } else if (state === "WIN") {
    drawFeedback("GEWONNEN!", color(0, 150, 0));
  } else if (state === "LOSE") {
    drawFeedback("OEI! -1 LEVEN", color(200, 0, 0));
  } else if (state === "GAMEOVER") {
    drawGameOver();
  } else if (state === "BOSS_INTRO") {
    drawFeedback("BOSS GAUNTLET!", color(255, 100, 0));
  } else if (state === "GAME_COMPLETE") {
    drawGameComplete();
  }
}

function drawMenu() {
  fill(0);
  noStroke();
  textSize(width * 0.05);
  text("GARIOBARE (copyrightfree ED)", width / 2, height * 0.2);
  textSize(width * 0.02);
  text(`Highscore: Stage ${highscore}`, width / 2, height * 0.28);
  drawButton(width / 2, height * 0.5, "Easy (Stage 20)", "Easy");
  drawButton(width / 2, height * 0.65, "Medium (Stage 40)", "Medium");
  drawButton(width / 2, height * 0.8, "Hard (Stage 60)", "Hard");
}

function drawButton(x, y, label, diff) {
  let btnW = width * 0.2;
  let btnH = height * 0.08;
  let hovering = mouseX > x - btnW/2 && mouseX < x + btnW/2 && mouseY > y - btnH/2 && mouseY < y + btnH/2;
  stroke(0);
  strokeWeight(2);
  fill(hovering ? 200 : 255);
  rect(x, y, btnW, btnH, 10);
  noStroke();
  fill(0);
  textSize(btnH * 0.3);
  text(label, x, y);
  if (hovering && mouseIsPressed) {
    if (!fullscreen()) fullscreen(true);
    userStartAudio(); 
    setupGameSession(diff);
  }
}

function setupGameSession(diff) {
  difficulty = diff;
  stage = 1;
  lives = 3; // Reset levens
  baseTime = (diff === "Easy") ? 7 : (diff === "Medium") ? 5 : 3;
  playMusic(musicAction);
  startNextStage();
}

function playMusic(track) {
  if (currentMusic) currentMusic.stop();
  currentMusic = track;
  if (currentMusic) currentMusic.loop();
}

function startNextStage() {
  if ((difficulty === "Easy" && stage > 20) || 
      (difficulty === "Medium" && stage > 40) || 
      (difficulty === "Hard" && stage > 60)) {
    state = "GAME_COMPLETE";
    if (currentMusic) currentMusic.stop();
    return;
  }

  if (stage === 20 || stage === 40 || stage === 60) {
    state = "BOSS_INTRO";
    bossCounter = 0;
    // Bonus leven bij de boss
    lives = min(lives + 1, 3);
    
    if (stage === 20) playMusic(musicBoss1);
    else if (stage === 40) playMusic(musicBoss2);
    else if (stage === 60) playMusic(musicBoss3);

    setTimeout(() => { state = "PLAYING"; initMinigame(); }, 2000);
  } else {
    state = "PLAYING";
    timer = baseTime;
    initMinigame();
  }
  gameActive = true;
}

function initMinigame() {
  let games = ["CLICK", "AVOID", "TYPE", "CATCH", "STAY"];
  gameType = random(games);
  let isBoss = (stage === 20 || stage === 40 || stage === 60);
  timer = isBoss ? 2.5 : baseTime;
  let speedMult = 1 + (stage * 0.06);

  if (gameType === "CLICK") {
    target.x = random(width * 0.1, width * 0.9);
    target.y = random(height * 0.2, height * 0.8);
    instruction = "KLIK!";
  } else if (gameType === "AVOID") {
    items = [];
    for(let i=0; i<12; i++) {
      items.push({x: random(width), y: random(-height, 0), speed: random(6, 9) * speedMult});
    }
    instruction = "ONTWIJK!";
  } else if (gameType === "TYPE") {
    target.letter = String.fromCharCode(floor(random(65, 91)));
    instruction = `TYP '${target.letter}'!`;
  } else if (gameType === "CATCH") {
    target.x = random(width * 0.1, width * 0.9);
    target.y = -50;
    target.speed = 8 * speedMult;
    instruction = "VANG!";
  } else if (gameType === "STAY") {
    target.x = width/2;
    target.y = height/2;
    instruction = "BLIJF ERIN!";
  }
}

function runGame() {
  timer -= 1/60;
  fill(0);
  noStroke();
  textSize(width * 0.04);
  
  let isBoss = (stage === 20 || stage === 40 || stage === 60);
  let displayInstr = isBoss ? `BOSS: ${instruction} (${bossCounter+1}/${totalBossGames})` : instruction;
  text(displayInstr, width/2, height * 0.15);

  if (gameType === "CLICK") {
    fill(255, 0, 0);
    ellipse(target.x, target.y, 80);
    if (mouseIsPressed && dist(mouseX, mouseY, target.x, target.y) < 40) win();
  } else if (gameType === "AVOID") {
    fill(0, 0, 255);
    rect(mouseX, height - 60, 50, 50); 
    fill(255, 0, 0);
    for (let i of items) {
      ellipse(i.x, i.y, 40); 
      i.y += i.speed;
      if (i.y > height + 20) { i.y = -20; i.x = random(width); }
      if (dist(mouseX, height - 60, i.x, i.y) < 45) lose();
    }
    if (timer <= 0) win();
  } else if (gameType === "TYPE") {
    textSize(width * 0.15);
    text(target.letter, width/2, height/2);
    if (keyIsPressed && key.toUpperCase() === target.letter) win();
  } else if (gameType === "CATCH") {
    fill(255, 150, 0);
    ellipse(target.x, target.y, 50);
    target.y += target.speed;
    fill(0);
    let plankW = width * 0.15;
    rect(mouseX, height - 50, plankW, 25); 
    if (target.y > height - 65 && target.y < height - 35 && abs(target.x - mouseX) < plankW/2) win();
    else if (target.y > height) lose();
  } else if (gameType === "STAY") {
    target.x = width/2 + sin(frameCount * 0.05) * (width * 0.25);
    target.y = height/2 + cos(frameCount * 0.08) * (height * 0.15);
    fill(100, 200, 255, 150);
    ellipse(target.x, target.y, 220); 
    if (timer <= 0) {
      if (dist(mouseX, mouseY, target.x, target.y) < 110) win();
      else lose();
    }
  }

  if (timer <= 0 && gameActive) {
    if (["CLICK", "TYPE", "CATCH"].includes(gameType)) lose();
  }
}

function win() {
  if (!gameActive) return;
  gameActive = false;
  let isBoss = (stage === 20 || stage === 40 || stage === 60);
  
  if (isBoss) {
    bossCounter++;
    if (bossCounter < totalBossGames) {
      state = "WIN";
      setTimeout(() => { state = "PLAYING"; initMinigame(); gameActive = true; }, 600);
    } else {
      finishStage();
    }
  } else {
    finishStage();
  }
}

function finishStage() {
  state = "WIN";
  if (stage === 20 || stage === 40 || stage === 60) playMusic(musicAction);
  setTimeout(() => { stage++; startNextStage(); }, 800);
}

function lose() {
  if (!gameActive) return;
  gameActive = false;
  lives--;

  if (lives <= 0) {
    if (stage > highscore) {
      highscore = stage;
      storeItem('warioHighscore', highscore);
    }
    state = "GAMEOVER";
    if (currentMusic) currentMusic.stop();
  } else {
    state = "LOSE";
    // Na een verlies herstart je dezelfde stage
    setTimeout(() => { startNextStage(); }, 1200);
  }
}

function drawUI() {
  // Teken Hartjes
  for (let i = 0; i < 3; i++) {
    fill(i < lives ? color(255, 0, 0) : color(100));
    noStroke();
    ellipse(30 + (i * 40), height - 50, 25);
  }

  fill(0);
  textSize(width * 0.015);
  textAlign(LEFT);
  text(`Stage: ${stage}`, 20, 30);
  textAlign(RIGHT);
  text(`Tijd: ${max(0, timer).toFixed(1)}s`, width - 20, 30);
  textAlign(CENTER);
  
  rectMode(CORNER);
  fill(255, 0, 0);
  let maxT = (stage === 20 || stage === 40 || stage === 60 ? 2.5 : baseTime);
  let barWidth = map(timer, 0, maxT, 0, width);
  rect(0, height - 20, barWidth, 20);
  rectMode(CENTER);
}

function drawGameOver() {
  fill(200, 0, 0);
  textSize(width * 0.08);
  text("GAME OVER", width/2, height/2 - 40);
  fill(0);
  textSize(width * 0.03);
  text(`Eindstand: Stage ${stage}`, width/2, height/2 + 40);
  text("Klik om terug te gaan", width/2, height * 0.8);
  if (mouseIsPressed) state = "MENU";
}

function drawGameComplete() {
  background(255, 215, 0);
  fill(0);
  textSize(width * 0.06);
  text("MASTER!", width/2, height * 0.3);
  textSize(width * 0.03);
  text(`Je bent de ${difficulty} mode doorgekomen!`, width/2, height * 0.5);
  text("Klik voor het menu", width/2, height * 0.8);
  if (mouseIsPressed) state = "MENU";
}

function drawFeedback(msg, col) {
  fill(col);
  noStroke();
  textSize(width * 0.08);
  text(msg, width/2, height/2);
}