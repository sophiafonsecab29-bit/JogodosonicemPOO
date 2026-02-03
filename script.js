
const gameplay = document.querySelector(".gameplay");
const scoreText = document.getElementById("score");

class Sound {
  constructor(src, loop = false, volume = 1) {
    this.audio = new Audio(src);
    this.audio.loop = loop;
    this.audio.volume = volume;
  }
  play() {
    try {
      this.audio.currentTime = 0;
      this.audio.play();
    } catch {}
  }
  stop() {
    this.audio.pause();
  }
}

const sounds = {
  jump: new Sound("./Arquivos/JumpSound.wav"),
  theme: new Sound("./Arquivos/somdosonic.mp3", true, 0.9),
  gameOver: new Sound("./Arquivos/GameOverSound.wav")
};

class Player {
  constructor({
    selector,
    x = 50,
    spriteIdle,
    spriteJump,
    jumpTime = 1000
  }) {
    this.el = document.querySelector(selector);

    this.x = x;
    this.jumping = false;
    this.spriteIdle = spriteIdle;
    this.spriteJump = spriteJump;
    this.jumpTime = jumpTime;

    this.el.style.left = this.x + "px";
    if (this.spriteIdle) this.el.src = this.spriteIdle;
  }

  left() {
    return this.el.offsetLeft;
  }

  bottom() {
    return +getComputedStyle(this.el).bottom.replace("px", "");
  }

  move(dir) {
    const limit =
      gameplay.clientWidth - this.el.clientWidth - 10;
    this.x = Math.max(0, Math.min(this.x + dir * 20, limit));
    this.el.style.left = this.x + "px";
  }

  jump() {
    if (this.jumping) return;

    this.jumping = true;
    sounds.jump.play();

    this.el.classList.add("jump");
    if (this.spriteJump) this.el.src = this.spriteJump;

    setTimeout(() => {
      this.el.classList.remove("jump");
      if (this.spriteIdle) this.el.src = this.spriteIdle;
      this.jumping = false;
    }, this.jumpTime);
  }
}
class Enemy {
  constructor({ selector, speed = 2 }) {
    this.el = document.querySelector(selector);
    this.speed = speed;
  }

  left() {
    return this.el.offsetLeft;
  }

  bottom() {
    return +getComputedStyle(this.el).bottom.replace("px", "");
  }

  stop() {
    this.el.style.animation = "none";
    this.el.style.left = this.left() + "px";
  }

  increaseSpeed() {
    if (this.speed > 0.6) {
      this.speed -= 0.2;
      this.el.style.animationDuration = this.speed + "s";
    }
  }
}
class Score {
  start() {
    this.value = 0;
    this.i = setInterval(() => {
      scoreText.textContent = "Pontuação: " + ++this.value;
    }, 100);
  }
  stop() {
    clearInterval(this.i);
  }
}
class Game {
  constructor(player, enemy) {
    this.player = player;
    this.enemy = enemy;
    this.score = new Score();
    this.started = false;
    this.over = false;
  }

  start() {
    if (this.started) return;
    this.started = true;
    sounds.theme.play();
    this.score.start();
  }

  collision() {
    return (
      this.enemy.left() < this.player.x + 100 &&
      this.enemy.left() > this.player.x &&
      this.player.bottom() < 220
    );
  }

  gameOver() {
    this.over = true;

    sounds.theme.stop();
    sounds.gameOver.play();
    this.score.stop();
    this.enemy.stop();

    gameplay.style.opacity = "0";

    setTimeout(() => {
      Object.assign(gameplay.style, {
        backgroundImage: 'url("./Arquivos/GameoverSMB-1.png")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        opacity: "1"
      });
    }, 200);

    if (!document.querySelector(".reiniciar-btn")) {
      const b = document.createElement("button");
      b.textContent = "Jogar Novamente";
      b.className = "reiniciar-btn";
      b.onclick = () => location.reload();
      gameplay.appendChild(b);
      b.focus();
    }
  }
}

const sonic = new Player({
  selector: ".sonic",
  spriteIdle: "./Arquivos/Sonic.gif",
  spriteJump: "./Arquivos/Sonic-Jump.gif",
  jumpTime: 1000
});

const eggman = new Enemy({
  selector: ".eggman",
  speed: 2
});

const game = new Game(sonic, eggman);

["click", "keydown"].forEach(e =>
  document.addEventListener(e, () => game.start())
);

document.addEventListener("keydown", e => {
  if (game.over) return;

  if (e.code === "Space" || e.code === "ArrowUp")
    game.player.jump();

  if (e.code === "ArrowLeft")
    game.player.move(-1);

  if (e.code === "ArrowRight")
    game.player.move(1);
});
setInterval(() => {
  if (!game.over && game.collision())
    game.gameOver();
}, 10);

setInterval(() => {
  if (!game.over)
    game.enemy.increaseSpeed();
}, 7000);
