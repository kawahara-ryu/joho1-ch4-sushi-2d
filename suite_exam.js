/**
 * 共通テスト実戦演習 ＆ LegoSuite 全マシマシ統合モジュール
 * 対象: （4章_2次元配列と二重ループ演習）二重ループ回転寿司
 */
(function initCh4SushiLoopSuite() {
    if (typeof LegoSuite === 'undefined') return;

    const sound = (typeof LegoSoundEngine !== 'undefined') ? new LegoSoundEngine() : null;
    const APP_ID = 'ch4-sushi-2d';
    const PASSCODE = '外側が行で内側が列、行の小計リセットは外側の中ニャ';

    let suiteScore = 0;
    const syncStampIfReady = () => {
        if (typeof LegoUI !== 'undefined' && LegoUI.recordStamp) {
            LegoUI.recordStamp(APP_ID, {
                title: '二重ループ回転寿司',
                chapter: 4,
                charName: 'サイバー寿司大将猫',
                bestScore: Math.max(1800, suiteScore),
                rank: suiteScore >= 2400 ? 'SSS' : 'AAA',
                passcode: PASSCODE
            });
        }
    };

    const suite = LegoSuite.create({
        appId: APP_ID,
        appTitle: '二重ループ回転寿司',
        chapter: 4,
        unitTitle: '2次元配列 Sushi[行][列]・二重ループ走査 ＆ 行小計・対角線',
        charName: 'サイバー回転寿司・猫大将',
        mascotSrc: './sushi_loop_title.jpg',
        mascotQuote: 'Sushi[i][j] は先が行i・後が列j！行ごとの小計リセットは内側ループの直前だニャ！',
        passcode: PASSCODE,
        sound,
        getScore: () => suiteScore,
        addScore: (pts) => {
            suiteScore += pts;
            if (suiteScore >= 1200) syncStampIfReady();
        },
        onMiss: () => {},
        jobLadder: [
            { minScore: 0, title: '皿洗い見習い猫' },
            { minScore: 1000, title: '座標[i][j]握り職人' },
            { minScore: 2200, title: '二重ループ走査板長' },
            { minScore: 3400, title: '免許皆伝・電脳寿司大将' }
        ],
        cramFormulas: [
            { head: '2次元配列の添字順', body: 'Sushi[行][列]！1つ目が縦の行(i)、2つ目が横の列(j)！[1][2]と[2][1]は別皿！' },
            { head: '行ごと小計リセット位置', body: '行小計 row_sum ← 0 は【外側ループの中・内側ループの直前】に置く！外だと全行累計に！' },
            { head: '二重ループ総実行回数', body: '外側M回 × 内側N回 ＝ M × N 回！（内側ループが1周全部終わるごとに外側が1つ進む！）' },
            { head: '主対角線の座標ルール', body: '左上→右下の対角要素は (0,0)(1,1)(2,2) ＝ 条件「i = j」（一重ループ Sushi[i][i] でもOK！）' }
        ],
        diagnoseMistake: (q) => {
            if (['ア', 'イ', 'ウ'].includes(q.label)) {
                return { id: 'rc_mix', name: '2次元配列[行][列]あべこべ病', tip: '1つ目が「行（横の段）」、2つ目が「列（縦の列）」！Sushi[1][2]＝1行目の2列目！' };
            }
            if (['エ', 'オ'].includes(q.label)) {
                return { id: 'reset_pos', name: '行小計リセット位置ミス症候群', tip: '各行の合計を出すには、内側ループへ入る直前（外側ループ内）で row_sum ← 0 にリセット！' };
            }
            return { id: 'nest_cnt', name: '二重ループ回数＆対角線うっかり症', tip: '総実行回数は足し算ではなく掛け算（外側M × 内側N）！対角線は i = j！' };
        },
        problemSets: [
            {
                shortName: '類題1（基本）：2次元配列 Sushi[i][j] ＆ 行ごとの小計リセット位置',
                badge: '3×3寿司レーン表・DNCL二重ループコード（全7空欄）',
                rescueSteps: [
                    { head: 'STEP 1：[行][列] の読み取り', body: '表1で <code>Sushi[1][2]</code> は「1行目の2列目」＝<b>250円</b>！（逆の <code>Sushi[2][1]</code> は200円！）' },
                    { head: 'STEP 2：行ごと小計のリセット位置', body: '行0(450円)・行1(650円)・行2(450円)を別々に出すため、<b>位置B（外側ループ内・内側ループ直前）</b>で <code>row_sum ← 0</code>！' },
                    { head: 'STEP 3：位置A(外側前)に置く罠', body: 'もし位置Aへ置くと行0の450円が消えず、行1表示時に 450 + 650 ＝ <b>1100円</b> になってしまう！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        行と列の2つの添字でマス目状にデータを管理する構造を <span class="ls-blank-chip" id="ls-chip-0">ア</span> という。<strong>表1</strong>の3行×3列の寿司価格表 <code>Sushi[i][j]</code>（行 <code>i</code>、列 <code>j</code> とも <code>0〜2</code> の0始まり）では、最初の添字 <code>i</code> が <span class="ls-blank-chip" id="ls-chip-1">イ</span> を、後ろの添字 <code>j</code> が列を表す。したがって <code>Sushi[1][2]</code> の価格は <span class="ls-blank-chip" id="ls-chip-2">ウ</span> 円である。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🍣 表1：3×3 回転寿司価格表 Sushi[i][j] ＆ 図1：行ごと小計を求める二重ループDNCL</div>
                        <div class="ls-img-figure">
                            <img src="./sushi_loop_title.jpg" alt="二重ループ回転寿司" class="ls-img-thumb">
                            <div style="flex:1;min-width:220px;">
                                <table class="ls-table">
                                    <thead><tr><th>行 i ＼ 列 j</th><th>j = 0</th><th>j = 1</th><th>j = 2</th><th>行小計</th></tr></thead>
                                    <tbody>
                                        <tr><td><strong>i = 0</strong></td><td>100</td><td>200</td><td>150</td><td>450</td></tr>
                                        <tr><td><strong>i = 1</strong></td><td>300</td><td>100</td><td class="hl-blank">250</td><td class="hl-blank">［オ］</td></tr>
                                        <tr><td><strong>i = 2</strong></td><td>150</td><td>200</td><td>100</td><td>450</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <div class="ls-code-mock" style="margin-top:8px;">// 【位置A】外側ループの直前
i を 0 から 2 まで 1 ずつ増やしながら繰り返す:
    // 【位置B】外側ループ内・内側ループの直前
    j を 0 から 2 まで 1 ずつ増やしながら繰り返す:
        // 【位置C】内側ループ内
        row_sum ← row_sum + Sushi[i][j]
    表示する("行", i, "小計:", row_sum)</div>
                    </div>

                    <p class="ls-passage-text">
                        <strong>図1</strong>の二重ループで「各行ごとの小計（行0: 450, 行1: 650, 行2: 450）」を正しく表示するには、初期化 <code>row_sum ← 0</code> を図1の <span class="ls-blank-chip" id="ls-chip-3">エ</span> に記述する必要がある。正しく記述したとき、行1（<code>i = 1</code>）の小計［オ］は <span class="ls-blank-chip" id="ls-chip-4">オ</span> 円と表示される。一方、もし誤って <code>row_sum ← 0</code> を<strong>【位置A】</strong>に置いてしまうと、行1の表示時点で前段の行0が加算されたままとなり <span class="ls-blank-chip" id="ls-chip-5">カ</span> 円と表示されてしまう。なお、この二重ループで内側の足し算 <code>row_sum ← row_sum + Sushi[i][j]</code> が実行される総回数は <span class="ls-blank-chip" id="ls-chip-6">キ</span> 回である。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：行と列の2つの添字 [i][j] で表形式に管理するデータ構造', opts: ['2次元配列', '1次元配列', '連結リスト', 'ハッシュ表'], ans: 0, hint: '縦（行）と横（列）の「2次元」のマス目配列！', exp: '行と列の2軸の添字で扱う配列を<strong>2次元配列</strong>といいます。' },
                    { label: 'イ', title: '空欄［イ］：Sushi[i][j] において最初の添字 i が表す向き', opts: ['行', '列', '斜め', '合計'], ans: 0, hint: '表1の左見出し（i = 0, 1, 2）が並んでいる横の段のこと！', exp: '慣例・共通テストとも1つ目の添字が<strong>行</strong>、2つ目の添字が列を表します。' },
                    { label: 'ウ', title: '空欄［ウ］：表1における Sushi[1][2]（1行目・2列目）の価格（円）', opts: ['250', '200', '100', '300'], ans: 0, hint: 'i=1 の行を右へ見て、j=2 の列と交差するマス！（200円は [2][1] なので逆！）', exp: '1行目・2列目の値は <strong>250円</strong> です。' },
                    { label: 'エ', title: '空欄［エ］：行ごとの小計を正しく出すため row_sum ← 0 を置くべき位置（図1）', opts: ['位置B', '位置A', '位置C', 'どこでも同じ'], ans: 0, hint: '新しい行 i に移るたびに1回だけ0へリセットしたい！', exp: '新しい行に入る直前＝<strong>位置B</strong>（外側ループ内・内側ループ直前）に置きます。' },
                    { label: 'オ', title: '空欄［オ］：表1の行1（i=1：300, 100, 250）の正しい小計（円）', opts: ['650', '450', '550', '1100'], ans: 0, hint: '300 ＋ 100 ＋ 250 ＝ ？', exp: '300 ＋ 100 ＋ 250 ＝ <strong>650円</strong> です。' },
                    { label: 'カ', title: '空欄［カ］：誤って row_sum ← 0 を【位置A】へ置いたとき行1で表示される金額（円）', opts: ['1100', '650', '250', '1550'], ans: 0, hint: '行0の小計(450)がリセットされずそのまま行1(650)に足されてしまう！', exp: '450 ＋ 650 ＝ <strong>1100円</strong>（全行の累積和）になってしまいます。' },
                    { label: 'キ', title: '空欄［キ］：図1の二重ループ（外側3回×内側3回）で足し算が実行される総回数', opts: ['9', '6', '3', '12'], ans: 0, hint: '外側3回 × 内側3回 ＝ 3 × 3！（3＋3＝6ではない！）', exp: '二重ループの総実行回数は掛け算で 3 × 3 ＝ <strong>9回</strong> です。' }
                ]
            },
            {
                shortName: '類題2（応用）：二重ループ実行回数・最大値座標特定 ＆ 対角スキャン',
                badge: '4×5レーン実行回数図・3×3最大値＆対角線SVG（全6空欄）',
                rescueSteps: [
                    { head: 'STEP 1：外側×内側の掛け算', body: '外側 <code>i=0〜3</code>（4回）× 内側 <code>j=0〜4</code>（5回）＝ <b>20回</b>！内側が0→4まで走り終えてから外側が+1！' },
                    { head: 'STEP 2：最大値と座標 (max_i, max_j)', body: '図1の3×3皿マトリクスで最も高い「500円(大トロ)」は <b>i=2, j=1</b>！値だけでなく座標変数2つも同時更新！' },
                    { head: 'STEP 3：左上→右下の主対角線', body: '緑枠の (0,0)(1,1)(2,2) はすべて <b>i = j</b>！和は 100 + 300 + 200 ＝ <b>600円</b>！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        外側ループが <code>i = 0〜3</code>（4回）、内側ループが <code>j = 0〜4</code>（5回）回る二重ループでは、内側ループが1セット（5回）完了するたびに外側変数 <code>i</code> が1だけ増えるため、最も内側の処理は合計 <span class="ls-blank-chip" id="ls-chip-0">ア</span> 回実行される。また、<code>i = 1</code> の3回目（<code>j = 2</code>）の直後に実行される座標の組は <span class="ls-blank-chip" id="ls-chip-1">イ</span> である。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🎯 図1：3×3 寿司皿マトリクス（主対角線＝緑枠・最大値大トロ＝赤枠）＆ 表1：走査パターン</div>
                        <div class="ls-fig-grid2">
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">図1：座標 (i, j) と皿の価格</div>
                                <svg class="ls-svg-light" viewBox="0 0 246 126" aria-label="2次元配列の対角線と最大値座標">
                                    <text x="68" y="16" text-anchor="middle" font-size="8.5" font-weight="800" fill="#475569">j=0</text>
                                    <text x="130" y="16" text-anchor="middle" font-size="8.5" font-weight="800" fill="#475569">j=1</text>
                                    <text x="192" y="16" text-anchor="middle" font-size="8.5" font-weight="800" fill="#475569">j=2</text>
                                    <text x="20" y="42" text-anchor="middle" font-size="8.5" font-weight="800" fill="#475569">i=0</text>
                                    <text x="20" y="76" text-anchor="middle" font-size="8.5" font-weight="800" fill="#475569">i=1</text>
                                    <text x="20" y="110" text-anchor="middle" font-size="8.5" font-weight="800" fill="#475569">i=2</text>

                                    <rect x="42" y="24" width="52" height="28" rx="4" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/><text x="68" y="42" text-anchor="middle" font-size="9" font-weight="800" fill="#14532d">100</text>
                                    <rect x="104" y="24" width="52" height="28" rx="4" fill="#f8fafc" stroke="#cbd5e1"/><text x="130" y="42" text-anchor="middle" font-size="9" fill="#334155">150</text>
                                    <rect x="166" y="24" width="52" height="28" rx="4" fill="#f8fafc" stroke="#cbd5e1"/><text x="192" y="42" text-anchor="middle" font-size="9" fill="#334155">250</text>

                                    <rect x="42" y="58" width="52" height="28" rx="4" fill="#f8fafc" stroke="#cbd5e1"/><text x="68" y="76" text-anchor="middle" font-size="9" fill="#334155">200</text>
                                    <rect x="104" y="58" width="52" height="28" rx="4" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/><text x="130" y="76" text-anchor="middle" font-size="9" font-weight="800" fill="#14532d">300</text>
                                    <rect x="166" y="58" width="52" height="28" rx="4" fill="#f8fafc" stroke="#cbd5e1"/><text x="192" y="76" text-anchor="middle" font-size="9" fill="#334155">150</text>

                                    <rect x="42" y="92" width="52" height="28" rx="4" fill="#f8fafc" stroke="#cbd5e1"/><text x="68" y="110" text-anchor="middle" font-size="9" fill="#334155">100</text>
                                    <rect x="104" y="92" width="52" height="28" rx="4" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/><text x="130" y="110" text-anchor="middle" font-size="9" font-weight="900" fill="#991b1b">500★</text>
                                    <rect x="166" y="92" width="52" height="28" rx="4" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/><text x="192" y="110" text-anchor="middle" font-size="9" font-weight="800" fill="#14532d">200</text>
                                </svg>
                            </div>
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">表1：よく出る走査条件</div>
                                <table class="ls-table">
                                    <thead><tr><th>目的</th><th>条件・書き方</th></tr></thead>
                                    <tbody>
                                        <tr><td>全マス走査</td><td>外側 i × 内側 j（M×N回）</td></tr>
                                        <tr><td>主対角線(緑)</td><td class="hl-blank">［オ］</td></tr>
                                        <tr><td>最大値座標</td><td>値更新時に max_i←i, max_j←j</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <p class="ls-passage-text">
                        <strong>図1</strong>の3×3マトリクスから最高価格の皿（500円★）とその座標 <code>(max_i, max_j)</code> を二重ループで探すと、<code>max_i =</code> <span class="ls-blank-chip" id="ls-chip-2">ウ</span>、<code>max_j =</code> <span class="ls-blank-chip" id="ls-chip-3">エ</span> となる。また、図1の緑枠で囲まれた左上から右下への主対角線（<code>(0,0), (1,1), (2,2)</code>）だけを取り出す共通条件は <span class="ls-blank-chip" id="ls-chip-4">オ</span> であり、これら3皿の合計金額は <span class="ls-blank-chip" id="ls-chip-5">カ</span> 円である。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：外側4回(i=0〜3)×内側5回(j=0〜4)の二重ループ総実行回数', opts: ['20', '9', '12', '16'], ans: 0, hint: '4回 × 5回 ＝ ？（足し算の9回に釣られない！）', exp: '外側4回 × 内側5回 ＝ <strong>20回</strong> 実行されます。' },
                    { label: 'イ', title: '空欄［イ］：二重ループで (i=1, j=2) の直後に実行される座標 (i, j)', opts: ['(1, 3)', '(2, 2)', '(2, 0)', '(0, 3)'], ans: 0, hint: '内側ループ j が 4 まで終わるまでは、外側 i は 1 のまま動かないよ！', exp: '内側変数 j だけが +1 されるため次は <strong>(1, 3)</strong> です。' },
                    { label: 'ウ', title: '空欄［ウ］：図1で最高価格 500★ がある行番号 max_i', opts: ['2', '1', '0', '3'], ans: 0, hint: '図1の赤枠 500★ の左端（i=?）を確認しよう！', exp: '500★は一番下の行 <strong>i = 2</strong> にあります。' },
                    { label: 'エ', title: '空欄［エ］：図1で最高価格 500★ がある列番号 max_j', opts: ['1', '2', '0', '3'], ans: 0, hint: '図1の赤枠 500★ の真上（j=?）を確認しよう！', exp: '500★は中央の列 <strong>j = 1</strong> にあります（座標 (2, 1)）。' },
                    { label: 'オ', title: '空欄［オ］：図1の緑枠（主対角線 (0,0)(1,1)(2,2)）に共通する添字条件', opts: ['i = j', 'i + j = 2', 'i > j', 'i < j'], ans: 0, hint: '(0,0), (1,1), (2,2) は行番号と列番号がすべてどうなっている？', exp: '主対角線の要素はすべて行と列が等しい <strong>i = j</strong>（<code>Sushi[i][i]</code>）です。' },
                    { label: 'カ', title: '空欄［カ］：図1の主対角線（緑枠3皿：100, 300, 200）の合計金額（円）', opts: ['600', '500', '700', '800'], ans: 0, hint: '100 ＋ 300 ＋ 200 ＝ ？', exp: '100 ＋ 300 ＋ 200 ＝ <strong>600円</strong> です。' }
                ]
            },
            {
                shortName: '類題3（2027予想）：2次元配列 3×3画像ぼかしフィルタ（複製配列＆端除外）',
                badge: '4×4画素マップSVG・4重ループ＆Copy分離（全6空欄）',
                rescueSteps: [
                    { head: 'STEP 1：端の画素を除外する境界ループ', body: '周囲3×3を参照するため外周（0行/列と末尾行/列）は計算不可！内側ループは <b>1 から tate - 2</b>！' },
                    { head: 'STEP 2：4重ループと3×3平均計算', body: '<code>dy=-1..1</code>・<code>dx=-1..1</code> で <b>Pic[i + dy][j + dx]</b> の9画素を足して9で割る！図1の(1,1)は 90÷9 ＝ <b>10</b>！' },
                    { head: 'STEP 3：なぜ複製配列 Copy が必須？', body: '元配列 <code>Pic</code> を直接上書きすると、次の画素の計算に<b>処理後の値</b>が混入して結果がズレるから！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        2026年度模試でも出題された<strong>2次元配列の画像処理（3×3ぼかしフィルタ）</strong>を考える。高さ <code>tate</code>・幅 <code>yoko</code> の2次元配列 <code>Pic[i][j]</code> に対し、自分と上下左右・斜めの計9画素の平均値（切り捨て）へ置き換えるには、隣が存在しない外周の端画素を除き、行ループ <code>i</code> を <span class="ls-blank-chip" id="ls-chip-0">ア</span> まで回す必要がある。<strong>図1</strong>の 4×4 画像では、外周12画素を除いた内側 <span class="ls-blank-chip" id="ls-chip-1">イ</span> 画素が処理対象となる。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🖼️ 図1：4×4 画像 <code>Pic[i][j]</code>（灰＝端除外、青＝処理対象4画素）＆ 表1：3×3フィルタ規則</div>
                        <div class="ls-fig-grid2">
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">図1：座標 (1,1) の周囲3×3（赤枠）平均＝［エ］</div>
                                <svg class="ls-svg-light" viewBox="0 0 246 138" aria-label="4x4 2次元配列ぼかしフィルタ図">
                                    <text x="64" y="14" text-anchor="middle" font-size="8" font-weight="800" fill="#475569">j=0</text>
                                    <text x="112" y="14" text-anchor="middle" font-size="8" font-weight="900" fill="#2563eb">j=1</text>
                                    <text x="160" y="14" text-anchor="middle" font-size="8" font-weight="900" fill="#2563eb">j=2</text>
                                    <text x="208" y="14" text-anchor="middle" font-size="8" font-weight="800" fill="#475569">j=3</text>
                                    <text x="20" y="34" text-anchor="middle" font-size="8" font-weight="800" fill="#475569">i=0</text>
                                    <text x="20" y="62" text-anchor="middle" font-size="8" font-weight="900" fill="#2563eb">i=1</text>
                                    <text x="20" y="90" text-anchor="middle" font-size="8" font-weight="900" fill="#2563eb">i=2</text>
                                    <text x="20" y="118" text-anchor="middle" font-size="8" font-weight="800" fill="#475569">i=3</text>
                                    <!-- Row 0 -->
                                    <rect x="42" y="20" width="44" height="24" fill="#e2e8f0" stroke="#94a3b8"/><text x="64" y="36" text-anchor="middle" font-size="9" fill="#475569">0</text>
                                    <rect x="90" y="20" width="44" height="24" fill="#e2e8f0" stroke="#94a3b8"/><text x="112" y="36" text-anchor="middle" font-size="9" fill="#475569">9</text>
                                    <rect x="138" y="20" width="44" height="24" fill="#e2e8f0" stroke="#94a3b8"/><text x="160" y="36" text-anchor="middle" font-size="9" fill="#475569">9</text>
                                    <rect x="186" y="20" width="44" height="24" fill="#e2e8f0" stroke="#94a3b8"/><text x="208" y="36" text-anchor="middle" font-size="9" fill="#475569">0</text>
                                    <!-- Row 1 -->
                                    <rect x="42" y="48" width="44" height="24" fill="#e2e8f0" stroke="#94a3b8"/><text x="64" y="64" text-anchor="middle" font-size="9" fill="#475569">9</text>
                                    <rect x="90" y="48" width="44" height="24" fill="#fef08a" stroke="#d97706" stroke-width="2"/><text x="112" y="64" text-anchor="middle" font-size="9.5" font-weight="900" fill="#92400e">27★</text>
                                    <rect x="138" y="48" width="44" height="24" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/><text x="160" y="64" text-anchor="middle" font-size="9" font-weight="800" fill="#1e3a8a">9</text>
                                    <rect x="186" y="48" width="44" height="24" fill="#e2e8f0" stroke="#94a3b8"/><text x="208" y="64" text-anchor="middle" font-size="9" fill="#475569">0</text>
                                    <!-- Row 2 -->
                                    <rect x="42" y="76" width="44" height="24" fill="#e2e8f0" stroke="#94a3b8"/><text x="64" y="92" text-anchor="middle" font-size="9" fill="#475569">9</text>
                                    <rect x="90" y="76" width="44" height="24" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/><text x="112" y="92" text-anchor="middle" font-size="9" font-weight="800" fill="#1e3a8a">9</text>
                                    <rect x="138" y="76" width="44" height="24" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/><text x="160" y="92" text-anchor="middle" font-size="9" font-weight="800" fill="#1e3a8a">9</text>
                                    <rect x="186" y="76" width="44" height="24" fill="#e2e8f0" stroke="#94a3b8"/><text x="208" y="92" text-anchor="middle" font-size="9" fill="#475569">0</text>
                                    <!-- Row 3 -->
                                    <rect x="42" y="104" width="44" height="24" fill="#e2e8f0" stroke="#94a3b8"/><text x="64" y="120" text-anchor="middle" font-size="9" fill="#475569">0</text>
                                    <rect x="90" y="104" width="44" height="24" fill="#e2e8f0" stroke="#94a3b8"/><text x="112" y="120" text-anchor="middle" font-size="9" fill="#475569">0</text>
                                    <rect x="138" y="104" width="44" height="24" fill="#e2e8f0" stroke="#94a3b8"/><text x="160" y="120" text-anchor="middle" font-size="9" fill="#475569">0</text>
                                    <rect x="186" y="104" width="44" height="24" fill="#e2e8f0" stroke="#94a3b8"/><text x="208" y="120" text-anchor="middle" font-size="9" fill="#475569">0</text>
                                    <!-- (1,1)周囲3x3の赤点線枠 -->
                                    <rect x="40" y="18" width="144" height="84" fill="none" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 2"/>
                                </svg>
                            </div>
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">表1：3×3 ぼかし4重ループの構造</div>
                                <table class="ls-table">
                                    <thead><tr><th>項目</th><th>DNCL 記述・意味</th></tr></thead>
                                    <tbody>
                                        <tr><td>行・列範囲</td><td class="hl-blank">［ア］（列も 1..yoko-2）</td></tr>
                                        <tr><td>近傍加算</td><td class="hl-blank"><code>wa = wa + ［ウ］</code></td></tr>
                                        <tr><td>書き込み先</td><td>複製配列 <code>Copy[i][j] = wa ÷ 9</code></td></tr>
                                        <tr><td>総加算回数</td><td class="hl-blank">内側画素数 × 9 ＝ ［カ］回</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <p class="ls-passage-text">
                        各内側画素 <code>(i, j)</code> について、縦オフセット <code>dy</code>（<code>-1〜1</code>）と横オフセット <code>dx</code>（<code>-1〜1</code>）の二重ループで <span class="ls-blank-chip" id="ls-chip-2">ウ</span> を合計し、9で割って複製配列 <code>Copy[i][j]</code> に保存する。<strong>図1</strong>の赤点線枠（<code>(1, 1)</code> の周囲9画素：合計 90）の平均値は <span class="ls-blank-chip" id="ls-chip-3">エ</span> である。このとき元配列 <code>Pic</code> を直接上書きせず <code>Copy</code> へ分けるのは <span class="ls-blank-chip" id="ls-chip-4">オ</span> であり、<strong>図1</strong>全体で近傍画素を加算する処理は合計 <span class="ls-blank-chip" id="ls-chip-5">カ</span> 回実行される。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：端の行（0 と tate-1）を除外して走査する行ループ i の範囲', opts: ['1 から tate - 2', '0 から tate - 1', '1 から tate - 1', '0 から tate - 2'], ans: 0, hint: '先頭行 0 と末尾行 tate - 1 の両端を1行ずつ外すよ！', exp: '両端を除いた内側行は <strong>1 から tate - 2</strong> です（4×4なら 1〜2）。' },
                    { label: 'イ', title: '空欄［イ］：図1（4×4画像）で端12画素を除いた処理対象の内側画素数', opts: ['4', '9', '12', '16'], ans: 0, hint: 'i=1..2 の2行 × j=1..2 の2列 ＝ 何画素？', exp: '(4 − 2) × (4 − 2) ＝ 2 × 2 ＝ <strong>4画素</strong> が処理対象です。' },
                    { label: 'ウ', title: '空欄［ウ］：元配列 Pic からオフセット (dy, dx) だけずらした近傍画素の参照式', opts: ['Pic[i + dy][j + dx]', 'Copy[i + dy][j + dx]', 'Pic[dy][dx]', 'Pic[i + dx][j + dy]'], ans: 0, hint: '行 i に縦ズレ dy、列 j に横ズレ dx を足して元配列 Pic を読む！', exp: '元画像の近傍画素は <strong>Pic[i + dy][j + dx]</strong> で参照します。' },
                    { label: 'エ', title: '空欄［エ］：図1で (1, 1) の周囲9画素（合計90）を9で割った Copy[1][1] の値', opts: ['10', '9', '12', '27'], ans: 0, hint: '(0+9+9) + (9+27+9) + (9+9+9) = 90。これを 9 で割ると？', exp: '90 ÷ 9 ＝ <strong>10</strong> になります（中央の27が周囲の9になじんでぼかされる！）。' },
                    { label: 'オ', title: '空欄［オ］：元配列 Pic を直接書き換えず複製配列 Copy を用意する決定的な理由', opts: ['処理途中の更新後の画素値が次の画素計算に混ざるのを防ぐため', '元配列の2次元データは読み取り専用で代入命令が使えないため', '端の12画素もすべて0へ自動消去して画像サイズを縮小するため', '合計値waを9で割るとき切り捨てではなく四捨五入を行うため'], ans: 0, hint: '(1,1)を先に10へ書き換えると、隣の(1,2)を計算するとき27ではなく10を読んでしまう！', exp: '元配列を直接書き換えると<strong>更新済みの値が後続画素の計算へ混入する</strong>ため、複製配列 Copy へ分離します。' },
                    { label: 'カ', title: '空欄［カ］：図1（内側4画素）で9画素ずつの加算が行われる総実行回数', opts: ['36', '13', '16', '81'], ans: 0, hint: '4重ループの総回数 ＝ 2(行) × 2(列) × 3(dy) × 3(dx) ＝ 4 × 9！', exp: '内側4画素 × 周囲9画素 ＝ <strong>36回</strong> 実行されます。' }
                ]
            }
        ],
        redPenCases: [
            {
                id: 'su-rp1', tab: '答案1：外側と内側の添字逆転', student: '🍣 あわて見習い板前猫の答案',
                intro: '3行×5列の2次元配列を二重ループで回したら範囲外エラーで大炎上！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '3行×5列の2次元配列 Sushi[行][列]（行0〜2、列0〜4）の全皿を合計したいニャ。', isWrong: false },
                    { text: '外側 i を 0〜2、内側 j を 0〜4 で回して Sushi[j][i] を足し合わせれば完璧ニャ！', isWrong: true },
                    { text: 'j=3 の瞬間に存在しない3行目を参照して範囲外エラー！正しくは Sushi[i][j] と書くニャ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 範囲外エラーの決定的な原因を指摘せよ！',
                tsukkomiOpts: [
                    '行が i(0〜2)、列が j(0〜4) なのに Sushi[j][i] と逆にしたせいで範囲外エラー！Sushi[i][j] にせよ！',
                    '3行×5列の2次元配列は正方形ではないので二重ループでは絶対に走査できない！',
                    '外側も内側も両方同じ変数 i を使って Sushi[i][i] と書けば全15皿が足せる！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'rc_mix', name: '2次元配列[行][列]あべこべ病', tip: '行ループ変数が i、列ループ変数が j なら必ず Sushi[i][j]！' },
                exp: '行数と列数が違う配列で <code>[j][i]</code> と逆にすると即・範囲外参照エラー！必ず <strong>Sushi[i][j]</strong>！'
            },
            {
                id: 'su-rp2', tab: '答案2：二重ループ回数＝足し算？', student: '🐱 どんぶり勘定ねこの答案',
                intro: '二重ループの実行回数を「掛け算」ではなく「足し算」してしまった！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '九九表を作るため、外側 i を 1〜9（9回）、内側 j を 1〜9（9回）の二重ループを組んだニャ。', isWrong: false },
                    { text: '外側が9回で内側も9回だから、掛け算処理は合計 9 + 9 = 18回 実行されるニャ！', isWrong: true },
                    { text: '外側の1回ごとに内側が9回フルで回るため、総実行回数は 9 × 9 = 81回 だニャ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 二重ループの総回数ルールを叩き込め！',
                tsukkomiOpts: [
                    '二重ループの総回数は掛け算（外側9 × 内側9 ＝ 81回）！足し算の18回は2つの別ループだ！',
                    '内側ループは外側が1周目しか動かないので合計9回しか実行されない！',
                    '9×9の二重ループは実行回数が 9 の 9 乗回になる！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'nest_cnt', name: '二重ループ加算⇔乗算ミス病', tip: '縦並びの別ループ＝M+N回 ／ 入れ子の二重ループ＝M×N回！' },
                exp: '入れ子（ネスト）の二重ループは必ず掛け算 <strong>M × N 回</strong>（九九なら81回）です！'
            },
            {
                id: 'su-rp3', tab: '答案3：小計リセットを内側ループ内へ', student: '🐟 激辛大根くらった猫の答案',
                intro: '行ごとの小計を求めたら一番右の皿1枚分の値段しか出なくなった！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '各行3皿の小計を出すため、外側 i(0〜2)・内側 j(0〜2) の二重ループを書いたニャ。', isWrong: false },
                    { text: '内側ループ(j)の中の先頭に row_sum ← 0 を置いてから Sushi[i][j] を足したニャ！', isWrong: true },
                    { text: '内側ループ内に置くと1皿ごとに0へ消えて右端の皿しか残らない！外側ループ内・内側直前が正解ニャ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 行小計リセットの正しい位置を指させ！',
                tsukkomiOpts: [
                    '内側ループ内に置くと毎皿リセット！外側ループ内（内側ループの直前）に置け！',
                    '外側ループよりもさらに外（前）へ置けば各行の小計が綺麗に独立する！',
                    'row_sum ← 0 は一番最後の表示する()の後ろに置くのがルールだ！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'reset_pos', name: '行小計リセット位置ミス症候群', tip: '全合計＝外側ループの前 ／ 行ごと小計＝外側ループ内・内側ループ直前！' },
                exp: '<strong>外側ループの中・内側ループの直前</strong>に置くことで「行が替わるたび1回だけリセット」されます！'
            }
        ],
        generateSpeedQ: () => {
            const pool = [
                { tag: '2次元配列', text: 'Sushi[2][4] で「2」と「4」はそれぞれ何番目？', o: ['2行目の4列目', '2列目の4行目', '合計6番目', '8番目'], a: 0 },
                { tag: '実行回数', text: '外側5回・内側4回の二重ループの総実行回数は？', o: ['20回', '9回', '16回', '25回'], a: 0 },
                { tag: '実行順序', text: '外側i(0..2)・内側j(0..2)で (i=0, j=2) の直後は？', o: ['(1, 0)', '(0, 3)', '(1, 2)', '(2, 0)'], a: 0 },
                { tag: 'リセット', text: '行ごとの小計を出すとき row_sum ← 0 を置く位置は？', o: ['外側ループ内・内側直前', '外側ループの前', '内側ループの中', 'ループの後'], a: 0 },
                { tag: 'リセット', text: '全要素の総合計を出すとき total ← 0 を置く位置は？', o: ['外側ループの前', '外側ループ内・内側直前', '内側ループの中', 'ループの後'], a: 0 },
                { tag: '対角線', text: '正方マトリクスで左上→右下の主対角線の添字条件は？', o: ['i = j', 'i > j', 'i < j', 'i + j = 0'], a: 0 }
            ];
            const p = pool[Math.floor(Math.random() * pool.length)];
            const ansTxt = p.o[p.a];
            const sh = [...p.o].sort(() => Math.random() - 0.5);
            return { tag: p.tag, text: p.text, opts: sh, ans: sh.indexOf(ansTxt) };
        },
        projectorQuestions: [
            { badge: 'LIVE Q1 // 添字の順番', q: '2次元配列 Sushi[1][3] が指す正しいマスはどれ？（0始まり）', choices: ['① 1行目の3列目', '② 3行目の1列目', '③ 1+3=4番目', '④ 1×3=3番目'], ans: 0, exp: '先が「行」、後が「列」！[1][3] と [3][1] は全く別の皿！' },
            { badge: 'LIVE Q2 // 二重ループ回数', q: '外側ループが6回、内側ループが5回回る二重ループの総実行回数は？', choices: ['① 11回', '② 25回', '③ 30回', '④ 36回'], ans: 2, exp: '入れ子（ネスト）の総実行回数は掛け算：6 × 5 ＝ 30回！' },
            { badge: 'LIVE Q3 // 行小計リセット', q: '各行ごとの小計を表示したい。row_sum ← 0 を記述する正しい位置は？', choices: ['① 外側ループの前', '② 外側ループ内・内側ループ直前', '③ 内側ループの先頭', '④ 表示直後'], ans: 1, exp: '行が変わるたびに1回リセットするため「外側ループ内・内側ループ直前」！' },
            { badge: 'LIVE Q4 // 走査順序', q: '外側i(0〜2)・内側j(0〜2) の二重ループで (i=1, j=2) の次に実行される組は？', choices: ['① (1, 3)', '② (2, 0)', '③ (2, 2)', '④ (0, 2)'], ans: 1, exp: '内側 j が上限2まで終わったので、外側 i が+1(2)になり内側 j が0から再始動 → (2, 0)！' },
            { badge: 'LIVE Q5 // 主対角線', q: '3×3配列で左上→右下の対角要素 (0,0)(1,1)(2,2) に共通する条件は？', choices: ['① i = j', '② i + j = 2', '③ i > j', '④ j = 0'], ans: 0, exp: '行番号と列番号が等しい「i = j」！Sushi[i][i] の一重ループでも走査できる！' }
        ]
    });

    window.appExamSuite = suite;
    const bindBtns = () => {
        document.getElementById('btn-suite-mock')?.addEventListener('click', () => suite.openMock());
        document.getElementById('btn-suite-hub')?.addEventListener('click', () => suite.openHub());
        document.querySelectorAll('[data-suite-open="mock"]').forEach((b) => b.addEventListener('click', () => suite.openMock()));
        document.querySelectorAll('[data-suite-open="hub"]').forEach((b) => b.addEventListener('click', () => suite.openHub()));
    };
    if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bindBtns);
    else bindBtns();
})();
