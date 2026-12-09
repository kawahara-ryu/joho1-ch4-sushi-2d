// ==========================================================================
// 『二重ループ回転寿司 〜皿の上の乱〜』
// メイン制御スクリプト（単一パスハイライター・2次元HUD・Web Audio SE）
// ==========================================================================

// アプリケーション状態
const state = {
  mode: 'all',
  questions: [],
  currentIndex: 0,
  score: 0,
  userAnswers: [],
  bgmEnabled: false,
  audioCtx: null,
  currentTraceStep: 0,
  activeTraceQuestion: null
};

// DOM要素
const el = {
  screenTitle: document.getElementById('screen-title'),
  screenQuiz: document.getElementById('screen-quiz'),
  screenResult: document.getElementById('screen-result'),
  
  // ヘッダー
  btnBgm: document.getElementById('btn-bgm'),
  bgmIcon: document.getElementById('bgm-icon'),
  bgmText: document.getElementById('bgm-text'),
  audioTitle: document.getElementById('audio-title'),
  audioMain: document.getElementById('audio-main'),
  
  // タイトル
  modeCards: document.querySelectorAll('.mode-card'),
  btnStart: document.getElementById('btn-start'),
  
  // クイズ
  quizProgressText: document.getElementById('quiz-progress-text'),
  quizProgressFill: document.getElementById('quiz-progress-fill'),
  quizScoreText: document.getElementById('quiz-score-text'),
  questionBadge: document.getElementById('question-badge'),
  questionCategory: document.getElementById('question-category'),
  questionTitle: document.getElementById('question-title'),
  questionDesc: document.getElementById('question-desc'),
  questionCode: document.getElementById('question-code'),
  sushiGridTable: document.getElementById('sushi-grid-table'),
  hudStatus: document.getElementById('hud-status'),
  choicesContainer: document.getElementById('choices-container'),
  explanationCard: document.getElementById('explanation-card'),
  expIcon: document.getElementById('exp-icon'),
  expTitle: document.getElementById('exp-title'),
  expBody: document.getElementById('exp-body'),
  btnNext: document.getElementById('btn-next'),
  
  // リザルト
  resultTitle: document.getElementById('result-title'),
  resultScoreDisplay: document.getElementById('result-score-display'),
  resultRankText: document.getElementById('result-rank-text'),
  resultComment: document.getElementById('result-comment'),
  secretCode: document.getElementById('secret-code'),
  btnCopySecret: document.getElementById('btn-copy-secret'),
  reviewCardsList: document.getElementById('review-cards-list'),
  btnRetry: document.getElementById('btn-retry'),
  btnHome: document.getElementById('btn-home'),
  
  // モーダル
  modalTrace: document.getElementById('modal-trace'),
  modalClose: document.getElementById('modal-close'),
  modalTitle: document.getElementById('modal-title'),
  modalGridTable: document.getElementById('modal-grid-table'),
  modalCoordText: document.getElementById('modal-coord-text'),
  btnStepPrev: document.getElementById('btn-step-prev'),
  btnStepNext: document.getElementById('btn-step-next'),
  modalStepIndicator: document.getElementById('modal-step-indicator'),
  modalActionDesc: document.getElementById('modal-action-desc')
};

// ==========================================================================
// Web Audio API による効果音ジェネレータ
// ==========================================================================
function getAudioContext() {
  if (!state.audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    state.audioCtx = new AudioContext();
  }
  if (state.audioCtx.state === 'suspended') {
    state.audioCtx.resume();
  }
  return state.audioCtx;
}

const Sound = {
  playClick() {
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch (e) {}
  },

  playCorrect() {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      // 和風ピンポン〜♪ 高音アルペジオ (E5 -> G#5 -> B5 -> E6)
      const freqs = [659.25, 830.61, 987.77, 1318.51];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);
        gain.gain.setValueAtTime(0, now + idx * 0.07);
        gain.gain.linearRampToValueAtTime(0.2, now + idx * 0.07 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.25);
      });
    } catch (e) {}
  },

  playWrong() {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      // 激辛ワサビ音（ブブー低周波）
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.linearRampToValueAtTime(110, now + 0.3);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } catch (e) {}
  },

  playScan() {
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1600, ctx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    } catch (e) {}
  }
};

// ==========================================================================
// BGM コントローラー
// ==========================================================================
function updateBgmState(enable) {
  state.bgmEnabled = enable;
  if (enable) {
    el.bgmIcon.textContent = '🔊';
    el.bgmText.textContent = 'BGM ON';
    el.btnBgm.style.borderColor = 'var(--cyan-neon)';
    if (el.screenTitle.style.display !== 'none') {
      el.audioTitle.volume = 0.35;
      el.audioTitle.play().catch(() => {});
      el.audioMain.pause();
    } else {
      el.audioMain.volume = 0.35;
      el.audioMain.play().catch(() => {});
      el.audioTitle.pause();
    }
  } else {
    el.bgmIcon.textContent = '🔈';
    el.bgmText.textContent = 'BGM OFF';
    el.btnBgm.style.borderColor = 'rgba(255, 255, 255, 0.2)';
    el.audioTitle.pause();
    el.audioMain.pause();
  }
}

el.btnBgm.addEventListener('click', () => {
  Sound.playClick();
  updateBgmState(!state.bgmEnabled);
});

// ==========================================================================
// 単一正規表現（Single-pass Regex）DNCLシンタックスハイライター
// （教訓5：多段階置換によるタグ属性破壊バグを恒久防止）
// ==========================================================================
function highlightDNCL(rawCode) {
  if (!rawCode) return '';

  // 1. HTML特殊文字の基本エスケープ
  let code = rawCode
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // 2. 空欄プレースホルダー 【 ア 】 【 A 】 等を先に退避置換
  code = code.replace(/【\s*([ア-ンA-Z0-9_]+)\s*】/g, '___TARGET_$1___');

  // 3. 単一正規表現による1回限りのトークナイズ置換
  // グループ1: 文字列 ("...")
  // グループ2: 制御構文・予約語
  // グループ3: 型名
  // グループ4: 数値
  // グループ5: 演算子 (←, <=, >=, +, -, *, /, ==, !=)
  const tokenRegex = /(&quot;.*?&quot;|".*?")|(\b(?:もし|ならば|そうでなければ|を実行し|の間|を繰り返す|増やしながら|減らしながら|かつ|または|ではない|関数|戻り値|改行なしで表示する|表示する)\b)|(\b(?:配列|整数|実数|文字列)\b)|(\b\d+\b)|(&lt;=|&gt;=|==|!=|←|&lt;|&gt;|\+|\-|\*|\/)/g;

  code = code.replace(tokenRegex, (match, pStr, pKw, pType, pNum, pOp) => {
    if (pStr) return `<span class="code-str">${pStr}</span>`;
    if (pKw) return `<span class="code-kw">${pKw}</span>`;
    if (pType) return `<span class="code-type">${pType}</span>`;
    if (pNum) return `<span class="code-num">${pNum}</span>`;
    if (pOp) return `<span class="code-op">${pOp}</span>`;
    return match;
  });

  // 4. 空欄プレースホルダーをハイライトタグに復元
  code = code.replace(/___TARGET_([ア-ンA-Z0-9_]+)___/g, '<span class="code-target">【 $1 】</span>');

  return code;
}

// ==========================================================================
// 2次元配列HUD（回転寿司レーン盤面）の描画ロジック
// ==========================================================================
function renderGrid(tableElement, gridData, activeCell = null, targetCell = null) {
  tableElement.innerHTML = '';
  if (!gridData || !gridData.length) return;

  const numRows = gridData.length;
  const numCols = gridData[0].length;

  // 1. ヘッダー行（列番号 [0] [1] [2]...）
  const headerRow = document.createElement('tr');
  const emptyCorner = document.createElement('th');
  emptyCorner.textContent = '行＼列';
  headerRow.appendChild(emptyCorner);

  for (let j = 0; j < numCols; j++) {
    const colTh = document.createElement('th');
    colTh.textContent = `[${j}]`;
    headerRow.appendChild(colTh);
  }
  tableElement.appendChild(headerRow);

  // 2. 各データ行（行番号 + セル）
  for (let i = 0; i < numRows; i++) {
    const tr = document.createElement('tr');
    
    // 行番号ヘッダー
    const rowTh = document.createElement('th');
    rowTh.textContent = `[${i}]`;
    tr.appendChild(rowTh);

    for (let j = 0; j < numCols; j++) {
      const td = document.createElement('td');
      td.className = 'sushi-cell';
      td.dataset.row = i;
      td.dataset.col = j;

      // 座標インジケータ（左上）
      const coordSpan = document.createElement('span');
      coordSpan.className = 'sushi-cell-coord';
      coordSpan.textContent = `${i},${j}`;
      td.appendChild(coordSpan);

      // セル内容
      const content = gridData[i][j];
      const textNode = document.createElement('span');
      textNode.textContent = content;
      td.appendChild(textNode);

      // 現在走査セル判定
      if (activeCell && activeCell[0] === i && activeCell[1] === j) {
        td.classList.add('active-scan');
      }

      // ターゲット（★付き）判定
      if (typeof content === 'string' && content.includes('★')) {
        td.classList.add('target-star');
      }

      tr.appendChild(td);
    }
    tableElement.appendChild(tr);
  }
}

// ==========================================================================
// ゲームフロー制御
// ==========================================================================

// モード選択
el.modeCards.forEach(card => {
  card.addEventListener('click', () => {
    Sound.playClick();
    el.modeCards.forEach(c => c.classList.remove('active'));
    card.classList.add('active');
    state.mode = card.dataset.mode;
  });
});

// ゲームスタート
el.btnStart.addEventListener('click', () => {
  Sound.playClick();
  getAudioContext();

  // モード別問題フィルタリング
  if (state.mode === 'beginner') {
    state.questions = QUESTIONS.filter(q => q.level === '初級');
  } else if (state.mode === 'intermediate') {
    state.questions = QUESTIONS.filter(q => q.level === '中級');
  } else if (state.mode === 'advanced') {
    state.questions = QUESTIONS.filter(q => q.level === '上級');
  } else {
    state.questions = [...QUESTIONS];
  }

  state.currentIndex = 0;
  state.score = 0;
  state.userAnswers = [];

  // 画面遷移
  el.screenTitle.style.display = 'none';
  el.screenResult.style.display = 'none';
  el.screenQuiz.style.display = 'flex';

  if (state.bgmEnabled) {
    updateBgmState(true);
  }

  showQuestion(0);
});

// 問題の表示
function showQuestion(index) {
  const q = state.questions[index];
  if (!q) {
    showResult();
    return;
  }

  // ステータス更新
  el.quizProgressText.textContent = `${index + 1} / ${state.questions.length}`;
  const progressPercent = ((index) / state.questions.length) * 100;
  el.quizProgressFill.style.width = `${progressPercent}%`;
  el.quizScoreText.textContent = `${state.score}点`;

  // 問題文・バッジ
  el.questionBadge.textContent = q.level;
  el.questionBadge.className = `question-badge tag-${q.level === '初級' ? 'beginner' : q.level === '中級' ? 'intermediate' : 'advanced'}`;
  el.questionCategory.textContent = q.category;
  el.questionTitle.textContent = q.title;
  el.questionDesc.textContent = q.desc;

  // DNCLコード（単一正規表現ハイライト）
  el.questionCode.innerHTML = highlightDNCL(q.code);

  // 2次元グリッドHUD描画
  renderGrid(el.sushiGridTable, q.gridData, q.activeCell);
  el.hudStatus.textContent = q.activeCell 
    ? `注目セル: Plate[${q.activeCell[0]}][${q.activeCell[1]}]` 
    : `盤面サイズ: ${q.gridData.length}行 × ${q.gridData[0].length}列`;

  // 選択肢の構築
  el.choicesContainer.innerHTML = '';
  el.explanationCard.style.display = 'none';

  const letters = ['ア', 'イ', 'ウ', 'エ'];
  q.choices.forEach((choiceText, cIdx) => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.innerHTML = `
      <span class="choice-index">${letters[cIdx]}</span>
      <span class="choice-text">${choiceText}</span>
    `;

    btn.addEventListener('click', () => {
      handleAnswer(cIdx, btn);
    });

    el.choicesContainer.appendChild(btn);
  });
}

// 回答処理
function handleAnswer(selectedIndex, clickedBtn) {
  const q = state.questions[state.currentIndex];
  const isCorrect = selectedIndex === q.answerIndex;

  // 全ボタン無効化
  const allBtns = el.choicesContainer.querySelectorAll('.choice-btn');
  allBtns.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === q.answerIndex) {
      btn.classList.add('correct');
    }
  });

  if (isCorrect) {
    Sound.playCorrect();
    state.score++;
    clickedBtn.classList.add('correct');
    el.expHeader = document.getElementById('exp-header');
    el.expHeader.className = 'exp-header correct';
    el.expIcon.textContent = '⭕';
    el.expTitle.textContent = '大正解！極上の一皿ニャ！';
  } else {
    Sound.playWrong();
    clickedBtn.classList.add('wrong');
    el.expHeader = document.getElementById('exp-header');
    el.expHeader.className = 'exp-header wrong';
    el.expIcon.textContent = '❌';
    el.expTitle.textContent = '激辛ワサビ直撃ニャ...！';
  }

  // 履歴保存
  state.userAnswers.push({
    question: q,
    selectedIndex,
    isCorrect
  });

  // スコア表示更新
  el.quizScoreText.textContent = `${state.score}点`;

  // 解説文の表示
  el.expBody.textContent = q.explanation;
  el.explanationCard.style.display = 'block';
  el.explanationCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// 「次へ」ボタン
el.btnNext.addEventListener('click', () => {
  Sound.playClick();
  state.currentIndex++;
  if (state.currentIndex < state.questions.length) {
    showQuestion(state.currentIndex);
  } else {
    showResult();
  }
});

// ==========================================================================
// リザルト画面 & Classroom 合言葉生成
// ==========================================================================
function generateSecretCode(mode, score, total) {
  const modeCode = mode.toUpperCase().slice(0, 3);
  const rate = Math.round((score / total) * 100);
  const salt = ((score * 37 + total * 13 + 7) % 997).toString(16).toUpperCase().padStart(3, '0');
  return `SUSHI-${modeCode}-${score}of${total}-${salt}`;
}

function showResult() {
  el.screenQuiz.style.display = 'none';
  el.screenResult.style.display = 'flex';

  const total = state.questions.length;
  const score = state.score;
  const rate = score / total;

  el.resultScoreDisplay.textContent = `${score} / ${total} 問 正解`;

  let rank = '';
  let comment = '';
  if (rate === 1.0) {
    rank = 'ランク: S+ (神速の電脳寿司職人)';
    comment = '圧巻ニャ！2次元配列の添字・行と列の二重ループ走査・対角スキャンまで完全掌握ニャ！共通テストも満点間違いなし！';
  } else if (rate >= 0.8) {
    rank = 'ランク: S (極上握り師)';
    comment = '素晴らしい冴えニャ！二重ループの制御と添字の規則性をしっかりと見抜けているニャ！';
  } else if (rate >= 0.6) {
    rank = 'ランク: A (一人前の板前)';
    comment = 'ナイスファイト！外側ループ（行）と内側ループ（列）の更新順序をもう一度復習すれば無敵になれるニャ！';
  } else {
    rank = 'ランク: B (見習い板前)';
    comment = '悔しいニャ！でも大丈夫、下の『皿ごとの全問復習』で二重ループのステップをじっくり動かして再挑戦するニャ！';
  }

  el.resultRankText.textContent = rank;
  el.resultComment.textContent = comment;

  // 合言葉生成
  const secret = generateSecretCode(state.mode, score, total);
  el.secretCode.textContent = secret;

  // 復習カードリスト生成
  el.reviewCardsList.innerHTML = '';
  state.userAnswers.forEach((ans, idx) => {
    const card = document.createElement('div');
    card.className = `review-item-card ${ans.isCorrect ? 'is-correct' : 'has-error'}`;
    card.innerHTML = `
      <div class="review-item-info">
        <h4>第${idx + 1}問：${ans.question.title} (${ans.question.category})</h4>
        <p>${ans.isCorrect ? '⭕ 正解' : '❌ 不正解'} | あなたの回答: ${ans.question.choices[ans.selectedIndex]} / 正解: ${ans.question.choices[ans.question.answerIndex]}</p>
      </div>
      <button class="btn-open-trace">トレース演武 ▶</button>
    `;

    card.querySelector('.btn-open-trace').addEventListener('click', (e) => {
      e.stopPropagation();
      openTraceModal(ans.question);
    });

    el.reviewCardsList.appendChild(card);
  });
}

// 合言葉コピー
el.btnCopySecret.addEventListener('click', () => {
  Sound.playClick();
  const text = el.secretCode.textContent;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => {
      el.btnCopySecret.textContent = 'コピー完了！';
      setTimeout(() => { el.btnCopySecret.textContent = 'コピー'; }, 2000);
    });
  } else {
    // フォールバック
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    el.btnCopySecret.textContent = 'コピー完了！';
    setTimeout(() => { el.btnCopySecret.textContent = 'コピー'; }, 2000);
  }
});

// もう一度挑戦
el.btnRetry.addEventListener('click', () => {
  Sound.playClick();
  el.screenResult.style.display = 'none';
  el.screenQuiz.style.display = 'flex';
  state.currentIndex = 0;
  state.score = 0;
  state.userAnswers = [];
  showQuestion(0);
});

// タイトルへ戻る
el.btnHome.addEventListener('click', () => {
  Sound.playClick();
  el.screenResult.style.display = 'none';
  el.screenQuiz.style.display = 'none';
  el.screenTitle.style.display = 'flex';
  if (state.bgmEnabled) {
    updateBgmState(true);
  }
});

// ==========================================================================
// トレース演武モーダル（二重ループシミュレータ）
// ==========================================================================
function openTraceModal(question) {
  Sound.playScan();
  state.activeTraceQuestion = question;
  state.currentTraceStep = 0;

  el.modalTitle.textContent = `トレース演武：${question.title}`;
  el.modalTrace.style.display = 'flex';

  updateModalTraceStep();
}

function updateModalTraceStep() {
  const q = state.activeTraceQuestion;
  if (!q || !q.traceSteps || !q.traceSteps.length) return;

  const totalSteps = q.traceSteps.length;
  const currentStepData = q.traceSteps[state.currentTraceStep];

  // ステップインジケータ
  el.modalStepIndicator.textContent = `ステップ ${state.currentTraceStep + 1} / ${totalSteps}`;
  el.modalCoordText.textContent = (currentStepData.i !== undefined && currentStepData.j !== undefined)
    ? `走査中: i = ${currentStepData.i}, j = ${currentStepData.j}`
    : `実行行: ${currentStepData.line}`;

  el.modalActionDesc.innerHTML = `<strong>【${currentStepData.line}】</strong><br>${currentStepData.action}`;

  // 盤面描画（現在のセルを光らせる）
  const activeCoord = (currentStepData.i !== undefined && currentStepData.j !== undefined)
    ? [currentStepData.i, currentStepData.j]
    : q.activeCell;

  renderGrid(el.modalGridTable, q.gridData, activeCoord);

  // ボタンの有効/無効
  el.btnStepPrev.disabled = state.currentTraceStep === 0;
  el.btnStepNext.disabled = state.currentTraceStep === totalSteps - 1;
}

el.btnStepPrev.addEventListener('click', () => {
  if (state.currentTraceStep > 0) {
    Sound.playClick();
    state.currentTraceStep--;
    updateModalTraceStep();
  }
});

el.btnStepNext.addEventListener('click', () => {
  const q = state.activeTraceQuestion;
  if (q && state.currentTraceStep < q.traceSteps.length - 1) {
    Sound.playScan();
    state.currentTraceStep++;
    updateModalTraceStep();
  }
});

el.modalClose.addEventListener('click', () => {
  Sound.playClick();
  el.modalTrace.style.display = 'none';
});

el.modalTrace.addEventListener('click', (e) => {
  if (e.target === el.modalTrace) {
    Sound.playClick();
    el.modalTrace.style.display = 'none';
  }
});

// ESCキーでモーダルを閉じる
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && el.modalTrace.style.display === 'flex') {
    el.modalTrace.style.display = 'none';
  }
});
