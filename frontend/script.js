const input = document.querySelector('#input');
const chatContainer = document.querySelector('#chat-container');
const askBtn = document.querySelector('#ask');
const micBtn = document.querySelector('#micBtn');
const stopBtn = document.querySelector('#stopBtn') || document.createElement("div");
const welcomeMsg = document.querySelector('#welcome-msg');

const threadId = Date.now().toString(36) + Math.random().toString(36).substring(2, 8);

let isTyping = false;
let isGenerating = false;
let currentTimeout = null;


// ✅ Auto resize + BUTTON CONTROL
input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = input.scrollHeight + "px";

  if (isGenerating) return;

  const hasText = input.value.trim().length > 0;

  if (hasText) {
    askBtn.classList.remove("hidden");
    micBtn.classList.add("hidden");
    stopBtn.classList.add("hidden");
  } else {
    micBtn.classList.remove("hidden");
    askBtn.classList.add("hidden");
    stopBtn.classList.add("hidden");
  }
});


// ✅ Typing Effect
function typeText(element, text, speed = 20) {
  let i = 0;
  element.innerHTML = "";
  isTyping = true;

  function typing() {

    if (!isTyping) {
      resetButtons();
      return;
    }

    if (i < text.length) {
      element.innerHTML += text.charAt(i);
      i++;

      currentTimeout = setTimeout(typing, speed);
    } else {
      isTyping = false;

      // 🔥 FIX: typing khatam → generating bhi false
      isGenerating = false;

      resetButtons(); // 🔥 buttons reset
    }
  }

  typing();
}


// 🛑 STOP BUTTON
stopBtn.addEventListener("click", () => {
  isTyping = false;
  isGenerating = false;

  if (currentTimeout) clearTimeout(currentTimeout);

  removeLoading();
  resetButtons();
});


// 🔥 BUTTON RESET
function resetButtons() {
  const hasText = input.value.trim().length > 0;

  if (hasText) {
    askBtn.classList.remove("hidden");
    micBtn.classList.add("hidden");
  } else {
    micBtn.classList.remove("hidden");
    askBtn.classList.add("hidden");
  }

  stopBtn.classList.add("hidden");
}


// 🔥 INTRO
function startIntro() {
  const intro = document.getElementById("intro-text");
  const second = document.getElementById("second-text");

  const introText = "Hi, I'm Vipin ✦ Gen AI & MERN Stack Developer ⚡";
  const secondText = "How can I help you today?";

  const speed = 60;

  isGenerating = false;

  typeText(intro, introText, speed);

  const typingTime = introText.length * speed;

  setTimeout(() => {
    setTimeout(() => {
      intro.classList.add("fade-up-out");

      setTimeout(() => {
        intro.style.display = "none";
        typeText(second, secondText, speed);
      }, 1000);

    }, 1200);
  }, typingTime);
}

window.addEventListener("load", startIntro);


// ✅ Chat UI
function appendMessage(role, text) {

  if (welcomeMsg) welcomeMsg.remove();

  const msgDiv = document.createElement('div');

  if (role === 'user') {
    msgDiv.className = "flex justify-end";

    msgDiv.innerHTML = `
      <div class="bg-indigo-500 text-white px-5 py-3 rounded-[22px] max-w-[75%] shadow-md">
        ${text}
      </div>
    `;
  } else {
    msgDiv.className = "flex items-start space-x-3";

    const contentDiv = document.createElement("div");

    msgDiv.innerHTML = `
      <div class="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center text-white text-xs">
        AI
      </div>
    `;

    contentDiv.className =
      "bg-[#1e293b] px-5 py-3 rounded-[20px] text-gray-200 max-w-[75%] leading-relaxed";

    msgDiv.appendChild(contentDiv);
    chatContainer.appendChild(msgDiv);

    typeText(contentDiv, text, 18);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    return;
  }

  chatContainer.appendChild(msgDiv);
  chatContainer.scrollTop = chatContainer.scrollHeight;
}


// ✅ Loading
function showLoading() {
  const div = document.createElement("div");
  div.id = "loading";
  div.className = "text-gray-400 text-sm animate-pulse";
  div.innerText = "Thinking...";
  chatContainer.appendChild(div);
}

function removeLoading() {
  document.getElementById("loading")?.remove();
}


// ✅ MAIN LOGIC
async function generate(text) {

  appendMessage("user", text);
  input.value = '';
  input.style.height = 'auto';

  isGenerating = true;

  stopBtn.classList.remove("hidden");
  askBtn.classList.add("hidden");
  micBtn.classList.add("hidden");

  showLoading();

  try {
    const assistantMessage = await callServer(text);

    if (!isGenerating) return;

    removeLoading();
    appendMessage("assistant", assistantMessage);

    // ❌ Yaha se hataya (ab typeText handle karega)
    // isGenerating = false;
    // resetButtons();

  } catch (err) {
    console.log(err);
    removeLoading();
    appendMessage("assistant", "Something went wrong ❌");

    isGenerating = false;
    resetButtons();
  }
}


// ✅ API
async function callServer(inputText) {
  const response = await fetch('http://localhost:3001/chat', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ threadId: threadId, message: inputText }),
  });

  const result = await response.json();
  return result.message;
}


// ✅ Events
askBtn.addEventListener('click', handleAsk);

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    handleAsk();
  }
});

async function handleAsk() {
  const text = input.value.trim();
  if (!text) return;
  await generate(text);
}