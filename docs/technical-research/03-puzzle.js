const puzzleScene = document.querySelector("#puzzleScene");
const puzzleBoard = document.querySelector("#puzzleBoard");
const solutionOutline = document.querySelector("#solutionOutline");
const puzzleCounter = document.querySelector("#puzzleCounter");
const puzzleStatus = document.querySelector("#puzzleStatus");
const resetPuzzle = document.querySelector("#resetPuzzle");
const pieces = [...document.querySelectorAll(".puzzle-piece")];

let placed = new Set();
let drag = null;

function targetFor(piece) {
  const boardRect = puzzleBoard.getBoundingClientRect();
  const outlineRect = solutionOutline.getBoundingClientRect();
  return {
    x: outlineRect.left - boardRect.left + Number(piece.dataset.piece) * 160,
    y: outlineRect.top - boardRect.top,
  };
}

function initialPositions() {
  const width = puzzleBoard.clientWidth;
  const y = Math.max(220, puzzleBoard.clientHeight - 275);
  return [
    { x: 45, y },
    { x: width / 2 - 80, y: y + 3 },
    { x: width - 205, y: y - 5 },
  ];
}

function setPosition(piece, x, y) {
  piece.style.left = `${x}px`;
  piece.style.top = `${y}px`;
}

function renderState() {
  puzzleCounter.textContent = `${placed.size} / 3 已归位`;
  if (placed.size === 3) {
    puzzleScene.classList.add("is-complete");
    puzzleStatus.textContent = "完成：三段记忆重新连在一起";
    puzzleStatus.dataset.state = "done";
  } else if (placed.size > 0) {
    puzzleStatus.textContent = `已经找回 ${placed.size} 段记忆`;
  } else {
    puzzleStatus.textContent = "拖动任意碎片开始";
  }
}

function placePiece(piece) {
  const target = targetFor(piece);
  setPosition(piece, target.x, target.y);
  piece.classList.add("is-placed");
  piece.setAttribute("aria-disabled", "true");
  placed.add(piece.dataset.piece);
  renderState();
}

function reset() {
  placed = new Set();
  puzzleScene.classList.remove("is-complete");
  delete puzzleStatus.dataset.state;
  const positions = initialPositions();
  pieces.forEach((piece, index) => {
    piece.classList.remove("is-placed");
    piece.removeAttribute("aria-disabled");
    setPosition(piece, positions[index].x, positions[index].y);
  });
  renderState();
}

pieces.forEach((piece) => {
  piece.addEventListener("pointerdown", (event) => {
    if (piece.classList.contains("is-placed")) return;
    const boardRect = puzzleBoard.getBoundingClientRect();
    const pieceRect = piece.getBoundingClientRect();
    drag = {
      piece,
      offsetX: event.clientX - pieceRect.left,
      offsetY: event.clientY - pieceRect.top,
      boardRect,
    };
    piece.setPointerCapture(event.pointerId);
    piece.style.zIndex = "8";
  });

  piece.addEventListener("pointermove", (event) => {
    if (!drag || drag.piece !== piece) return;
    const maxX = puzzleBoard.clientWidth - piece.offsetWidth;
    const maxY = puzzleBoard.clientHeight - piece.offsetHeight;
    const x = Math.max(0, Math.min(maxX, event.clientX - drag.boardRect.left - drag.offsetX));
    const y = Math.max(0, Math.min(maxY, event.clientY - drag.boardRect.top - drag.offsetY));
    setPosition(piece, x, y);
  });

  piece.addEventListener("pointerup", () => {
    if (!drag || drag.piece !== piece) return;
    const target = targetFor(piece);
    const x = Number.parseFloat(piece.style.left);
    const y = Number.parseFloat(piece.style.top);
    piece.style.zIndex = "4";
    if (Math.hypot(x - target.x, y - target.y) <= 78) placePiece(piece);
    else puzzleStatus.textContent = "还差一点：靠近虚线中的对应位置";
    drag = null;
  });

  piece.addEventListener("pointercancel", () => { drag = null; piece.style.zIndex = "4"; });
  piece.addEventListener("keydown", (event) => {
    if ((event.code === "Enter" || event.code === "Space") && !piece.classList.contains("is-placed")) {
      event.preventDefault();
      placePiece(piece);
    }
  });
});

resetPuzzle.addEventListener("click", reset);
window.addEventListener("resize", reset);
reset();
