const mailScene = document.querySelector("#mailScene");
const resumeCard = document.querySelector("#resumeCard");
const mailSlot = document.querySelector("#mailSlot");
const mailStatus = document.querySelector("#mailStatus");
const resetMail = document.querySelector("#resetMail");

let mailDrag = null;
let sent = false;

function slotHit(cardRect) {
  const slotRect = mailSlot.getBoundingClientRect();
  const centerX = cardRect.left + cardRect.width / 2;
  const centerY = cardRect.top + cardRect.height / 2;
  return centerX >= slotRect.left - 70 && centerX <= slotRect.right + 70 && centerY >= slotRect.top - 55 && centerY <= slotRect.bottom + 55;
}

function sendResume() {
  if (sent) return;
  sent = true;
  const cardRect = resumeCard.getBoundingClientRect();
  const slotRect = mailSlot.getBoundingClientRect();
  const deltaX = slotRect.left + slotRect.width / 2 - (cardRect.left + cardRect.width / 2);
  const deltaY = slotRect.top + slotRect.height / 2 - (cardRect.top + cardRect.height / 2);
  resumeCard.style.setProperty("--post-x", `${deltaX}px`);
  resumeCard.style.setProperty("--post-y", `${deltaY}px`);
  resumeCard.classList.add("is-sent");
  mailScene.classList.add("is-sent");
  mailSlot.classList.remove("is-target");
  mailStatus.textContent = "已投递：接下来只需要等待回音";
  mailStatus.dataset.state = "done";
}

function reset() {
  sent = false;
  mailDrag = null;
  resumeCard.classList.remove("is-sent");
  mailScene.classList.remove("is-sent");
  mailSlot.classList.remove("is-target");
  resumeCard.style.left = "12%";
  resumeCard.style.top = "38%";
  resumeCard.style.transform = "rotate(-4deg)";
  resumeCard.style.opacity = "1";
  resumeCard.style.transition = "none";
  delete mailStatus.dataset.state;
  mailStatus.textContent = "简历还在手中";
}

resumeCard.addEventListener("pointerdown", (event) => {
  if (sent) return;
  const sceneRect = mailScene.getBoundingClientRect();
  const cardRect = resumeCard.getBoundingClientRect();
  mailDrag = { offsetX: event.clientX - cardRect.left, offsetY: event.clientY - cardRect.top, sceneRect };
  resumeCard.style.left = `${cardRect.left - sceneRect.left}px`;
  resumeCard.style.top = `${cardRect.top - sceneRect.top}px`;
  resumeCard.style.transform = "rotate(0deg)";
  resumeCard.setPointerCapture(event.pointerId);
});

resumeCard.addEventListener("pointermove", (event) => {
  if (!mailDrag || sent) return;
  const maxX = mailScene.clientWidth - resumeCard.offsetWidth;
  const maxY = mailScene.clientHeight - resumeCard.offsetHeight;
  const x = Math.max(0, Math.min(maxX, event.clientX - mailDrag.sceneRect.left - mailDrag.offsetX));
  const y = Math.max(0, Math.min(maxY, event.clientY - mailDrag.sceneRect.top - mailDrag.offsetY));
  resumeCard.style.left = `${x}px`;
  resumeCard.style.top = `${y}px`;
  const hit = slotHit(resumeCard.getBoundingClientRect());
  mailSlot.classList.toggle("is-target", hit);
  mailStatus.textContent = hit ? "松开鼠标，完成投递" : "把简历对准邮箱窄缝";
});

resumeCard.addEventListener("pointerup", () => {
  if (!mailDrag || sent) return;
  const hit = slotHit(resumeCard.getBoundingClientRect());
  mailDrag = null;
  if (hit) sendResume();
  else {
    resumeCard.style.transition = "left 320ms ease-out, top 320ms ease-out, transform 320ms ease-out";
    resumeCard.style.left = "12%";
    resumeCard.style.top = "38%";
    resumeCard.style.transform = "rotate(-4deg)";
    window.setTimeout(() => { resumeCard.style.transition = "none"; }, 340);
    mailSlot.classList.remove("is-target");
    mailStatus.textContent = "没有投进去，再试一次";
  }
});

resumeCard.addEventListener("pointercancel", reset);
resumeCard.addEventListener("keydown", (event) => {
  if ((event.code === "Enter" || event.code === "Space") && !sent) {
    event.preventDefault();
    sendResume();
  }
});
resetMail.addEventListener("click", reset);
reset();
