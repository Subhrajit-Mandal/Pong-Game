import { useEffect, useRef, useState } from "react";
import "./App.css";

function App() {
  // Scores
  const [leftScore, setLeftScore] = useState(0);
  const [rightScore, setRightScore] = useState(0);

  // Game states
  const [gameStatus, setGameStatus] = useState("start");
  const [countdown, setCountdown] = useState(null);
  // DOM references
  const gameBoardRef = useRef(null);
  const leftPaddleRef = useRef(null);
  const rightPaddleRef = useRef(null);
  const ballRef = useRef(null);

  // Keys currently being pressed
  const keys = useRef({
    w: false,
    s: false,
    ArrowUp: false,
    ArrowDown: false,
  });

  // Game engine
  const game = useRef({
    leftPaddleY: 50,
    rightPaddleY: 50,

    ballX: 50,
    ballY: 50,

    velocityX: 0,
    velocityY: 0,

    ballSpeed: 0.4,
    initialSpeed: 0.4,
    maxSpeed: 0.9,
    speedIncrease: 1.06,

    status: "start",
  });

  const resetBall = (direction = 1) => {
    const currentGame = game.current;

    // Start from the centre
    currentGame.ballX = 50;
    currentGame.ballY = 50;

    // Reset to initial speed
    currentGame.ballSpeed = currentGame.initialSpeed;

    // Slight random angle
    const randomAngle =
      (Math.random() - 0.5) * (Math.PI / 3);

    // Apply direction only horizontally
    currentGame.velocityX =
      Math.cos(randomAngle) *
      currentGame.ballSpeed *
      direction;

    currentGame.velocityY =
      Math.sin(randomAngle) *
      currentGame.ballSpeed;
  };

  const startCountdown = (direction = null) => {
    const currentGame = game.current;

    currentGame.status = "countdown";
    setGameStatus("countdown");

    setCountdown(3);

    let count = 3;

    const countdownInterval = setInterval(() => {
      count--;

      if (count > 0) {
        setCountdown(count);
        return;
      }

      clearInterval(countdownInterval);

      setCountdown("GO!");

      setTimeout(() => {
        if (direction !== null) {
          resetBall(direction);
        }

        currentGame.status = "playing";
        setGameStatus("playing");

        setTimeout(() => {
          setCountdown(null);
        }, 400);
      }, 500);
    }, 800);
  };

  const startGame = () => {
    startCountdown(
      Math.random() > 0.5 ? 1 : -1
    );
  };

  const togglePause = () => {
    const currentGame = game.current;

    if (currentGame.status === "playing") {
      currentGame.status = "paused";
      setGameStatus("paused");
    } else if (currentGame.status === "paused") {
      currentGame.status = "playing";
      setGameStatus("playing");
    }
  };

  const restartGame = () => {
    const currentGame = game.current;

    setLeftScore(0);
    setRightScore(0);

    currentGame.leftPaddleY = 50;
    currentGame.rightPaddleY = 50;

    currentGame.ballX = 50;
    currentGame.ballY = 50;

    currentGame.ballSpeed =
      currentGame.initialSpeed;

    currentGame.velocityX = 0;
    currentGame.velocityY = 0;

    currentGame.status = "start";

    setGameStatus("start");
  };

  const triggerImpact = (paddleRef) => {
  // Paddle hit animation
  if (paddleRef.current) {
    paddleRef.current.classList.remove("paddle-hit");

    // Force the browser to restart the animation
    void paddleRef.current.offsetWidth;

    paddleRef.current.classList.add("paddle-hit");
  }

  // Ball glow animation
    if (ballRef.current) {
      ballRef.current.classList.remove("ball-hit");

      void ballRef.current.offsetWidth;

      ballRef.current.classList.add("ball-hit");
    }

    // Small screen shake
    if (gameBoardRef.current) {
      gameBoardRef.current.classList.remove("screen-shake");

      void gameBoardRef.current.offsetWidth;

      gameBoardRef.current.classList.add("screen-shake");
    }
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (event) => {
      const key =
        event.key.length === 1
          ? event.key.toLowerCase()
          : event.key;

      // Prevent page scrolling
      if (
        key === "ArrowUp" ||
        key === "ArrowDown" ||
        key === " "
      ) {
        event.preventDefault();
      }

      // Start game
      if (event.code === "Space") {
        if (
          game.current.status === "start" ||
          game.current.status === "gameover"
        ) {
          restartGame();
          setTimeout(startGame, 50);
        }
      }

      // Pause
      if (key === "p") {
        togglePause();
      }

      // Restart
      if (key === "r") {
        restartGame();
      }

      // Track paddle keys
      if (key in keys.current) {
        keys.current[key] = true;
      }
    };

    const handleKeyUp = (event) => {
      const key =
        event.key.length === 1
          ? event.key.toLowerCase()
          : event.key;

      if (key in keys.current) {
        keys.current[key] = false;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );

      window.removeEventListener(
        "keyup",
        handleKeyUp
      );
    };
  }, []);

  // Main game loop
  useEffect(() => {
    let animationFrameId;

    const gameLoop = () => {
      const currentGame = game.current;
      const paddleSpeed = 0.4;
      const maxBounceAngle = Math.PI / 3;

      if (currentGame.status === "playing") {
        /*
          ----------------
          PADDLE MOVEMENT
          ----------------
        */

        if (keys.current.w) {
          currentGame.leftPaddleY = Math.max(
            10,
            currentGame.leftPaddleY - paddleSpeed
          );
        }

        if (keys.current.s) {
          currentGame.leftPaddleY = Math.min(
            90,
            currentGame.leftPaddleY + paddleSpeed
          );
        }

        if (keys.current.ArrowUp) {
          currentGame.rightPaddleY = Math.max(
            10,
            currentGame.rightPaddleY - paddleSpeed
          );
        }

        if (keys.current.ArrowDown) {
          currentGame.rightPaddleY = Math.min(
            90,
            currentGame.rightPaddleY + paddleSpeed
          );
        }

        /*
          -------------
          BALL MOVEMENT
          -------------
        */

        currentGame.ballX +=
          currentGame.velocityX;

        currentGame.ballY +=
          currentGame.velocityY;

        // Top and bottom wall collision
        if (
          currentGame.ballY <= 2 ||
          currentGame.ballY >= 98
        ) {
          currentGame.velocityY *= -1;
        }

        /*
          ----------------
          PADDLE COLLISION
          ----------------
        */

        const leftPaddleTop =
          currentGame.leftPaddleY - 10;

        const leftPaddleBottom =
          currentGame.leftPaddleY + 10;

        const rightPaddleTop =
          currentGame.rightPaddleY - 10;

        const rightPaddleBottom =
          currentGame.rightPaddleY + 10;

        // LEFT PADDLE
        if (
          currentGame.ballX <= 6 &&
          currentGame.ballX >= 4 &&
          currentGame.ballY >= leftPaddleTop &&
          currentGame.ballY <= leftPaddleBottom &&
          currentGame.velocityX < 0
        ) {
          const relativeIntersectY =
            (currentGame.ballY -
              currentGame.leftPaddleY) / 10;

          const bounceAngle =
            relativeIntersectY *
            maxBounceAngle;

          currentGame.ballSpeed =
            Math.min(
              currentGame.ballSpeed *
                currentGame.speedIncrease,
              currentGame.maxSpeed
            );

          currentGame.velocityX =
            Math.cos(bounceAngle) *
            currentGame.ballSpeed;

          currentGame.velocityY =
            Math.sin(bounceAngle) *
            currentGame.ballSpeed;

          triggerImpact(leftPaddleRef);
        }

        // RIGHT PADDLE
        if (
          currentGame.ballX >= 94 &&
          currentGame.ballX <= 96 &&
          currentGame.ballY >= rightPaddleTop &&
          currentGame.ballY <= rightPaddleBottom &&
          currentGame.velocityX > 0
        ) {
          const relativeIntersectY =
            (currentGame.ballY -
              currentGame.rightPaddleY) / 10;

          const bounceAngle =
            relativeIntersectY *
            maxBounceAngle;

          currentGame.ballSpeed =
            Math.min(
              currentGame.ballSpeed *
                currentGame.speedIncrease,
              currentGame.maxSpeed
            );

          currentGame.velocityX =
            -Math.cos(bounceAngle) *
            currentGame.ballSpeed;

          currentGame.velocityY =
            Math.sin(bounceAngle) *
            currentGame.ballSpeed;
        
          triggerImpact(rightPaddleRef);
        }

        /*
          --------
          SCORING
          --------
        */

        // LEFT PLAYER MISSES
        if (currentGame.ballX < 0) {
          setRightScore((score) => {
            const newScore = score + 1;

            if (newScore >= 10) {
              currentGame.status = "gameover";
              setGameStatus("gameover");

              currentGame.velocityX = 0;
              currentGame.velocityY = 0;
            } else {
              // Player 2 scored, so Player 2 serves toward Player 1
              startCountdown(1);
            }

            return newScore;
          });
        }


        // RIGHT PLAYER MISSES
        if (currentGame.ballX > 100) {
          setLeftScore((score) => {
            const newScore = score + 1;

            if (newScore >= 10) {
              currentGame.status = "gameover";
              setGameStatus("gameover");

              currentGame.velocityX = 0;
              currentGame.velocityY = 0;
            } else {
              // Player 1 scored, so Player 1 serves toward Player 2
              startCountdown(-1);
            }

            return newScore;
          });
        }
      }

      /*
        -----------
        UPDATE DOM
        -----------
      */

      if (leftPaddleRef.current) {
        leftPaddleRef.current.style.top =
          `${currentGame.leftPaddleY}%`;
      }

      if (rightPaddleRef.current) {
        rightPaddleRef.current.style.top =
          `${currentGame.rightPaddleY}%`;
      }

      if (ballRef.current) {
        ballRef.current.style.left =
          `${currentGame.ballX}%`;

        ballRef.current.style.top =
          `${currentGame.ballY}%`;
      }

      animationFrameId =
        requestAnimationFrame(gameLoop);
    };

    animationFrameId =
      requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(
        animationFrameId
      );
    };
  }, []);

  const winner =
    leftScore >= 10
      ? "PLAYER 1"
      : rightScore >= 10
      ? "PLAYER 2"
      : null;

  return (
    <main className="app">
      <h1>PONG</h1>

      <div className="scoreboard">
        <div>
          <span>PLAYER 1</span>
          <strong>{leftScore}</strong>
        </div>

        <div className="divider">:</div>

        <div>
          <span>PLAYER 2</span>
          <strong>{rightScore}</strong>
        </div>
      </div>

      <div className="game-board">
        <div className="center-line"></div>

        <div
          ref={leftPaddleRef}
          className="paddle paddle-left"
        />

        <div
          ref={ballRef}
          className="ball"
        />

        <div
          ref={rightPaddleRef}
          className="paddle paddle-right"
        />

        {/* START SCREEN */}
        {gameStatus === "start" && (
          <div className="game-message">
            <h2>READY?</h2>
            <p>Press SPACE to start</p>
          </div>
        )}

        {/* COUNTDOWN */}
        {gameStatus === "countdown" && (
          <div className="countdown-message">
            <div className="countdown-number">
              {countdown}
            </div>
          </div>
        )}

        {/* PAUSED */}
        {gameStatus === "paused" && (
          <div className="game-message">
            <h2>PAUSED</h2>
            <p>Press P to continue</p>
          </div>
        )}

        {/* GAME OVER */}
        {gameStatus === "gameover" && (
          <div className="game-message">
            <h2>{winner} WINS!</h2>
            <p>Press SPACE to play again</p>
          </div>
        )}
      </div>

      <p className="controls">
        Player 1: W / S &nbsp; | &nbsp;
        Player 2: ↑ / ↓
        <br />
        SPACE: Start &nbsp; | &nbsp;
        P: Pause &nbsp; | &nbsp;
        R: Reset
      </p>
    </main>
  );
}

export default App;