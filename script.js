let currentLang = 'ru';

// НАСТРОЙКИ ТЕСТА
const QUESTIONS_PER_TEST = 20; // 20 вопросов * 5 баллов = 100 баллов
const POINTS_PER_QUESTION = 5;
const TEST_TIME_MINUTES = 15;

// Ссылка на твою Google Таблицу (из Google Apps Script)
const GOOGLE_SHEET_URL = 'https://script.google.com/macros/s/AKfycbxBuWJm_riLf5ac1W_wKAB25K1uMvsgKPPCHm58mA6IpLQ4fmn9TgFGcXhbkPzzx8E/exec'

const TEACHER_TELEGRAM = '';
const TEACHER_WHATSAPP = '';

let timerInterval = null;
let timeLeftSeconds = 0;
let activeQuestions = [];
let isTestActive = false;
let tabSwitchCount = 0;

const translations = {
  ru: {
    pageTitle: 'Тесты по английскому языку',
    nameLabel: 'Имя ученика:',
    namePlaceholder: 'Введите имя и фамилию...',
    blockLabel: 'Выберите блок:',
    startBtn: 'Начать тест',
    checkBtn: 'Проверить ответы',
    enterNameAlert: 'Пожалуйста, введите имя ученика!',
    noQuestions: 'Для этого блока вопросы скоро будут добавлены.',
    timeUpAlert: 'Время вышло! Тест автоматически проверен.',
    savingResult: '⏳ Сохраняем результат в журнал учителя...',
    savedResult: '✅ Результат автоматически сохранён в журнале учителя!',
    sendTg: 'Отправить в Telegram',
    sendWa: 'Отправить в WhatsApp',
    resultText: (name, score100, correct, total) =>
      `Ученик: ${name} — Результат: ${score100} / 100 баллов (${correct} из ${total})`,
    tabInfo: (count) => count > 0 ? `⚠️ Переключений вкладки: ${count}` : '✅ Без переключений вкладки',
    reportMessage: (name, blockTitle, score100, correct, total, timeSpent, switches) =>
      `📋 Результат теста\n👤 Ученик: ${name}\n📚 Тема: ${blockTitle}\n🏆 Баллы: ${score100} из 100 (${correct}/${total})\n⏱ Время: ${timeSpent}\n👀 Выходов со страницы: ${switches}`
  },
  tj: {
    pageTitle: 'Тестҳо аз забони англисӣ',
    nameLabel: 'Номи хонанда:',
    namePlaceholder: 'Ном ва насабро ворид кунед...',
    blockLabel: 'Блокро интихоб кунед:',
    startBtn: 'Оғози тест',
    checkBtn: 'Санҷиши ҷавобҳо',
    enterNameAlert: 'Лутфан, номи хонандаро ворид кунед!',
    noQuestions: 'Барои ин блок саволҳо ба наздикӣ илова мешаванд.',
    timeUpAlert: 'Вақт тамом шуд! Тест ба таври худкор санҷида шуд.',
    savingResult: '⏳ Натиҷа ба журнали муаллим сабт мешавад...',
    savedResult: '✅ Натиҷа ба таври худкор ба журнали муаллим фиристода шуд!',
    sendTg: 'Фиристодан ба Telegram',
    sendWa: 'Фиристодан ба WhatsApp',
    resultText: (name, score100, correct, total) =>
      `Хонанда: ${name} — Натиҷа: ${score100} / 100 хол (${correct} аз ${total})`,
    tabInfo: (count) => count > 0 ? `⚠️ Баромадан аз саҳифа: ${count} маротиба` : '✅ Бе баромадан аз саҳифа',
    reportMessage: (name, blockTitle, score100, correct, total, timeSpent, switches) =>
      `📋 Натиҷаи тест\n👤 Хонанда: ${name}\n📚 Мавзӯъ: ${blockTitle}\n🏆 Холҳо: ${score100} аз 100 (${correct}/${total})\n⏱ Вақт: ${timeSpent}\n👀 Баромадан аз саҳифа: ${switches}`
  }
};

// БАНК ВОПРОСОВ (Block 1: 40 вопросов — выпадают 20 случайных по 5 баллов = 100 баллов)
const quizzes = {
  block1: [
    { question: "I usually ___ up at 7 o'clock.", options: ["get", "gets", "getting"], answer: 0 },
    { question: "My father ___ in an office.", options: ["work", "works", "working"], answer: 1 },
    { question: "They ___ football on Sundays.", options: ["play", "plays", "playing"], answer: 0 },
    { question: "___ do you live? — In Istaravshan.", options: ["Who", "Where", "When"], answer: 1 },
    { question: "___ is your English lesson? — On Mondays.", options: ["When", "Why", "What"], answer: 0 },
    { question: "___ is that man? — He is my uncle.", options: ["Where", "Who", "When"], answer: 1 },
    { question: "___ do you go to school? — By bus.", options: ["How", "Who", "Where"], answer: 0 },
    { question: "This is ___ bag, not yours.", options: ["my", "me", "mine"], answer: 0 },
    { question: "This is ___ phone.", options: ["Ali", "Ali's", "Alis"], answer: 1 },
    { question: "We love ___ parents very much.", options: ["our", "we", "us"], answer: 0 },
    { question: "What is ___ name? — Her name is Malika.", options: ["his", "her", "their"], answer: 1 },
    { question: "She ___ two brothers.", options: ["have got", "has got", "is got"], answer: 1 },
    { question: "___ you got a pen?", options: ["Do", "Have", "Are"], answer: 1 },
    { question: "I ___ got a car, I walk to work.", options: ["haven't", "hasn't", "don't"], answer: 0 },
    { question: "___ a big table in the kitchen.", options: ["There is", "There are", "It is"], answer: 0 },
    { question: "___ some new students in our class.", options: ["There is", "There are", "Is there"], answer: 1 },
    { question: "___ any chairs in the room?", options: ["Is there", "Are there", "There are"], answer: 1 },
    { question: "We have a class ___ Monday morning.", options: ["at", "in", "on"], answer: 2 },
    { question: "My birthday is ___ May.", options: ["in", "on", "at"], answer: 0 },
    { question: "The lesson starts ___ 9 o'clock.", options: ["in", "on", "at"], answer: 2 },
    { question: "I drink tea ___ the morning.", options: ["in", "on", "at"], answer: 0 },
    { question: "I don't have ___ apples in my bag.", options: ["some", "any", "a"], answer: 1 },
    { question: "There is ___ water in the bottle.", options: ["some", "any", "many"], answer: 0 },
    { question: "Have you got ___ brothers or sisters?", options: ["some", "any", "a"], answer: 1 },
    { question: "I ___ swim very well, I go to the pool every week.", options: ["can", "can't", "am"], answer: 0 },
    { question: "___ I open the window, please?", options: ["Can", "Am", "Have"], answer: 0 }
  ],
  block2: [
    { question: "Look! The children ___ in the yard right now.", options: ["play", "are playing", "is playing"], answer: 1 },
    { question: "She ___ a book at the moment.", options: ["isn't reading", "aren't reading", "don't read"], answer: 0 },
    { question: "___ they coming to the lesson today?", options: ["Is", "Do", "Are"], answer: 2 },
    { question: "It is ___ outside. Take your umbrella!", options: ["raining", "rain", "rains"], answer: 0 },
    { question: "How ___ water do you drink every day?", options: ["many", "much", "few"], answer: 1 },
    { question: "How ___ apples are on the table?", options: ["much", "little", "many"], answer: 2 },
    { question: "We don't have ___ time before the class starts.", options: ["many", "much", "a few"], answer: 1 },
    { question: "She has ___ friends at the learning center.", options: ["a lot of", "much", "a little"], answer: 0 },
    { question: "There is a ___ milk left in the cup.", options: ["few", "many", "little"], answer: 2 },
    { question: "The cat is sleeping ___ the sofa.", options: ["on", "in", "at"], answer: 0 },
    { question: "Put your phone ___ your bag, please.", options: ["in", "on", "under"], answer: 0 },
    { question: "The school is ___ the bank and the park.", options: ["between", "in", "on"], answer: 0 },
    { question: "___ the window, please. It's hot in here.", options: ["Opens", "Open", "Opening"], answer: 1 },
    { question: "___ noisy in the classroom!", options: ["Don't be", "Not be", "Doesn't be"], answer: 0 },
    { question: "Listen carefully and ___ the new words.", options: ["repeats", "repeating", "repeat"], answer: 2 },
    { question: "I don't know this rule. Can you help ___?", options: ["I", "me", "my"], answer: 1 },
    { question: "We like our English teacher. She helps ___ a lot.", options: ["us", "we", "our"], answer: 0 },
    { question: "Where are my glasses? I can't find ___.", options: ["they", "their", "them"], answer: 2 },
    { question: "___ you like a cup of tea?", options: ["Do", "Would", "Are"], answer: 1 },
    { question: "Would you like ___ to the cinema tonight?", options: ["go", "going", "to go"], answer: 2 },
    { question: "Would you like some coffee? — Yes, please. I ___ it.", options: ["prefer", "preferring", "prefers"], answer: 0 },
    { question: "He is wearing a suit, so he is going to a ___ event.", options: ["formal", "noisy", "empty"], answer: 0 },
    { question: "A tailor can ___ clothes and make a new jacket.", options: ["cook", "sew", "drive"], answer: 1 },
    { question: "It's sunny today, ___ she is wearing a warm coat.", options: ["and", "but", "or"], answer: 1 },
    { question: "What time ___ the bus leave in the morning?", options: ["does", "is", "do"], answer: 0 }
  ],
  block3: [
    { question: "You ___ sleep more before the exam.", options: ["should", "mustn't", "were"], answer: 0 },
    { question: "Students ___ wear a uniform in this school. It's the rule.", options: ["can", "must", "might"], answer: 1 },
    { question: "You ___ park here — there is a 'No Parking' sign.", options: ["mustn't", "should", "have to"], answer: 0 },
    { question: "This task is ___ than the previous one.", options: ["more difficult", "most difficult", "difficult"], answer: 0 },
    { question: "Yesterday was the ___ day of the week.", options: ["cold", "colder", "coldest"], answer: 2 },
    { question: "English is ___ than it seemed at the beginning.", options: ["easier", "easiest", "more easy"], answer: 0 },
    { question: "Where ___ you go last weekend?", options: ["did", "do", "were"], answer: 0 },
    { question: "She ___ to the learning center yesterday because she was ill.", options: ["didn't go", "doesn't go", "wasn't go"], answer: 0 },
    { question: "What ___ doing when the teacher called you?", options: ["you were", "were you", "did you"], answer: 1 },
    { question: "While I ___ dinner, the phone rang.", options: ["cooked", "was cooking", "am cooking"], answer: 1 },
    { question: "They ___ football when it started to rain.", options: ["played", "were playing", "play"], answer: 1 },
    { question: "Have you ever ___ to Istanbul?", options: ["be", "been", "being"], answer: 1 },
    { question: "I have ___ finished my homework.", options: ["already", "ago", "last"], answer: 0 },
    { question: "She hasn't sent the message ___.", options: ["just", "yet", "already"], answer: 1 },
    { question: "We have lived in this town ___ five years.", options: ["since", "for", "from"], answer: 1 },
    { question: "He has worked at the company ___ 2023.", options: ["for", "since", "during"], answer: 1 },
    { question: "If it rains tomorrow, we ___ at home.", options: ["stay", "will stay", "stayed"], answer: 1 },
    { question: "If you ___ hard, you will pass the test easily.", options: ["study", "will study", "studied"], answer: 0 },
    { question: "The train ___ at 8:30 every morning.", options: ["arrives", "arrive", "arriving"], answer: 0 },
    { question: "Could you please ___ me how to get to the station?", options: ["tell", "say", "speak"], answer: 0 },
    { question: "He ___ a new job last month.", options: ["got", "get", "gets"], answer: 0 },
    { question: "We need to ___ the problem before Friday.", options: ["solve", "paint", "borrow"], answer: 0 },
    { question: "This is the ___ book in our library.", options: ["interesting", "more interesting", "most interesting"], answer: 2 },
    { question: "You don't ___ come early tomorrow — the class starts later.", options: ["have to", "mustn't", "can't"], answer: 0 },
    { question: "I ___ my keys, so I couldn't open the door.", options: ["forgot", "forget", "forgetting"], answer: 0 }
  ],
  block4: [
    { question: "If I had more time, I ___ travel more.", options: ["will", "would", "am"], answer: 1 },
    { question: "If she ___ English better, she would apply for that job.", options: ["spoke", "speaks", "will speak"], answer: 0 },
    { question: "If we lived closer to the center, we ___ walk to work.", options: ["could", "can", "will"], answer: 0 },
    { question: "This letter ___ yesterday morning.", options: ["sent", "was sent", "is sent"], answer: 1 },
    { question: "English ___ in many countries around the world.", options: ["speaks", "is spoken", "was spoken"], answer: 1 },
    { question: "The new school ___ next year.", options: ["will build", "will be built", "is built"], answer: 1 },
    { question: "He said that he ___ tired after the long trip.", options: ["was", "is", "will be"], answer: 0 },
    { question: "She asked me where I ___ from.", options: ["come", "came", "am coming"], answer: 1 },
    { question: "They told us they ___ arrive at six o'clock.", options: ["would", "will", "can"], answer: 0 },
    { question: "Please ___ the form before you submit it.", options: ["fill in", "give up", "turn down"], answer: 0 },
    { question: "Don't ___ — keep practicing every day!", options: ["give up", "look for", "put off"], answer: 0 },
    { question: "We had to ___ the meeting until next week.", options: ["put off", "look after", "take off"], answer: 0 },
    { question: "I'm really looking forward to ___ the new project.", options: ["start", "starting", "started"], answer: 1 },
    { question: "He decided ___ a new course to improve his skills.", options: ["taking", "to take", "take"], answer: 1 },
    { question: "___ it was raining heavily, they went for a walk.", options: ["Although", "Because", "So"], answer: 0 },
    { question: "We stayed indoors ___ the strong wind.", options: ["although", "because of", "however"], answer: 1 },
    { question: "She speaks so ___ that everyone understands her.", options: ["clearly", "clear", "clarity"], answer: 0 },
    { question: "That was a ___ decision; it saved us a lot of money.", options: ["wise", "wisely", "wisdom"], answer: 0 },
    { question: "By the time we arrived, the lesson ___.", options: ["had started", "has started", "starts"], answer: 0 },
    { question: "She had already ___ her homework before dinner.", options: ["done", "did", "doing"], answer: 0 },
    { question: "Can you ___ me a hand with these boxes?", options: ["lend", "give", "make"], answer: 1 },
    { question: "It's important to ___ a good impression at the interview.", options: ["make", "do", "have"], answer: 0 },
    { question: "Let's ___ a decision before tomorrow's meeting.", options: ["make", "do", "take"], answer: 0 },
    { question: "He has a great ___ of humor.", options: ["sense", "feeling", "mind"], answer: 0 },
    { question: "We need to ___ our goals step by step.", options: ["achieve", "invent", "refuse"], answer: 0 }
  ]
};
const langRuBtn = document.querySelector('#lang-ru');
const langTjBtn = document.querySelector('#lang-tj');
const setupBox = document.querySelector('#setup-box');
const startBtn = document.querySelector('#start-btn');
const checkBtn = document.querySelector('#check-btn');
const quizArea = document.querySelector('#quiz-area');
const questionsContainer = document.querySelector('#questions-container');
const resultBox = document.querySelector('#result-box');
const timerBox = document.querySelector('#timer-box');
const studentBadge = document.querySelector('#student-badge');

function shuffleArray(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prepareRandomizedQuestions(bank, count) {
  const selected = shuffleArray(bank).slice(0, count);
  return selected.map((q) => {
    const mappedOptions = q.options.map((text, idx) => ({
      text,
      isCorrect: idx === q.answer
    }));
    const shuffledOptions = shuffleArray(mappedOptions);
    return {
      question: q.question,
      options: shuffledOptions.map((o) => o.text),
      answer: shuffledOptions.findIndex((o) => o.isCorrect)
    };
  });
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function startTimer() {
  clearInterval(timerInterval);
  timeLeftSeconds = TEST_TIME_MINUTES * 60;
  timerBox.textContent = `⏳ ${formatTime(timeLeftSeconds)}`;
  timerBox.classList.remove('danger');

  timerInterval = setInterval(() => {
    timeLeftSeconds--;
    timerBox.textContent = `⏳ ${formatTime(timeLeftSeconds)}`;

    if (timeLeftSeconds <= 60) {
      timerBox.classList.add('danger');
    }

    if (timeLeftSeconds <= 0) {
      clearInterval(timerInterval);
      alert(translations[currentLang].timeUpAlert);
      finishQuiz();
    }
  }, 1000);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden && isTestActive) {
    tabSwitchCount++;
  }
});

function updateLanguage(lang) {
  currentLang = lang;
  const t = translations[lang];

  document.querySelector('#page-title').textContent = t.pageTitle;
  document.querySelector('#name-label').textContent = t.nameLabel;
  document.querySelector('#student-name').placeholder = t.namePlaceholder;
  document.querySelector('#block-label').textContent = t.blockLabel;
  startBtn.textContent = t.startBtn;
  checkBtn.textContent = t.checkBtn;

  langRuBtn.classList.toggle('active', lang === 'ru');
  langTjBtn.classList.toggle('active', lang === 'tj');
}

langRuBtn.addEventListener('click', () => updateLanguage('ru'));
langTjBtn.addEventListener('click', () => updateLanguage('tj'));

startBtn.addEventListener('click', () => {
  const studentName = document.querySelector('#student-name').value.trim();
  const selectedBlock = document.querySelector('#block-select').value;
  const t = translations[currentLang];

  if (studentName === '') {
    alert(t.enterNameAlert);
    return;
  }

  const bank = quizzes[selectedBlock] || [];
  questionsContainer.innerHTML = '';
  resultBox.classList.add('hidden');

  if (bank.length === 0) {
    questionsContainer.innerHTML = `<p>${t.noQuestions}</p>`;
    quizArea.classList.remove('hidden');
    checkBtn.classList.add('hidden');
    return;
  }

  activeQuestions = prepareRandomizedQuestions(bank, QUESTIONS_PER_TEST);
  tabSwitchCount = 0;
  isTestActive = true;

  setupBox.classList.add('hidden');
  studentBadge.textContent = `👤 ${studentName}`;
  checkBtn.classList.remove('hidden');

  activeQuestions.forEach((item, qIndex) => {
    const card = document.createElement('div');
    card.className = 'question-card';

    const title = document.createElement('div');
    title.className = 'question-title';
    title.textContent = `${qIndex + 1}. ${item.question} (${POINTS_PER_QUESTION} б.)`;
    card.appendChild(title);

    item.options.forEach((opt, optIndex) => {
      const label = document.createElement('label');
      label.className = 'option-label';

      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = `q-${qIndex}`;
      radio.value = optIndex;

      label.appendChild(radio);
      label.append(` ${opt}`);
      card.appendChild(label);
    });

    questionsContainer.appendChild(card);
  });

  quizArea.classList.remove('hidden');
  startTimer();
});

function sendToGoogleSheet(payload, statusElement, t) {
  if (!GOOGLE_SHEET_URL) return;
  statusElement.textContent = t.savingResult;

  fetch(GOOGLE_SHEET_URL, {
    method: 'POST',
    mode: 'no-cors',

    body: JSON.stringify(payload)
  })
    .then(() => {
      statusElement.textContent = t.savedResult;
    })
    .catch(() => {
      statusElement.textContent = '';
    });
}

function finishQuiz() {
  if (!isTestActive) return;
  isTestActive = false;
  clearInterval(timerInterval);

  const studentName = document.querySelector('#student-name').value.trim();
  const blockSelect = document.querySelector('#block-select');
  const selectedBlock = blockSelect.value;
  const blockTitle = blockSelect.options[blockSelect.selectedIndex].text;
  const t = translations[currentLang];

  let correctCount = 0;

  activeQuestions.forEach((item, qIndex) => {
    const labels = document.querySelectorAll(`input[name="q-${qIndex}"]`);
    labels.forEach((input, optIndex) => {
      input.disabled = true;
      const label = input.parentElement;
      label.classList.remove('correct', 'wrong');

      if (optIndex === item.answer) {
        label.classList.add('correct');
      }
      if (input.checked && optIndex !== item.answer) {
        label.classList.add('wrong');
      }
      if (input.checked && optIndex === item.answer) {
        correctCount++;
      }
    });
  });

  checkBtn.classList.add('hidden');

  const score100 = correctCount * POINTS_PER_QUESTION;
  const spentSeconds = TEST_TIME_MINUTES * 60 - Math.max(0, timeLeftSeconds);
  const timeSpentStr = formatTime(spentSeconds);

  const message = encodeURIComponent(
    t.reportMessage(studentName, blockTitle, score100, correctCount, activeQuestions.length, timeSpentStr, tabSwitchCount)
  );
  const tgUrl = TEACHER_TELEGRAM
    ? `https://t.me/${TEACHER_TELEGRAM}?text=${message}`
    : `https://t.me/share/url?url=${encodeURIComponent(' ')}&text=${message}`;
  const waUrl = TEACHER_WHATSAPP
    ? `https://wa.me/${TEACHER_WHATSAPP}?text=${message}`
    : `https://api.whatsapp.com/send?text=${message}`;

  resultBox.innerHTML = `
    <div>${t.resultText(studentName, score100, correctCount, activeQuestions.length)}</div>
    <div style="font-size: 14px; margin-top: 6px; font-weight: normal;">${t.tabInfo(tabSwitchCount)}</div>
    <div id="sheet-status" style="font-size: 14px; margin-top: 6px; color: #15803d;"></div>
    <div class="share-buttons">
      <a class="share-btn tg-btn" href="${tgUrl}" target="_blank">${t.sendTg}</a>
      <a class="share-btn wa-btn" href="${waUrl}" target="_blank">${t.sendWa}</a>
    </div>
  `;
  resultBox.classList.remove('hidden');

  sendToGoogleSheet(
    {
      name: studentName,
      block: blockTitle,
      score100: score100,
      correctCount: `${correctCount}/${activeQuestions.length}`,
      timeSpent: timeSpentStr,
      tabSwitches: tabSwitchCount
    },
    document.querySelector('#sheet-status'),
    t
  );
}

checkBtn.addEventListener('click', finishQuiz);