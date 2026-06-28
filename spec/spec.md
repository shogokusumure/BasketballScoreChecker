# ソフトウェア詳細設計書 (SDD)

## 1. システム概要・アーキテクチャ
本システムは、ブラウザの `LocalStorage` のみをデータベースとして使用するフロントエンド完結型のバスケスタッツ記録アプリケーションである。

### 技術スタック（推奨）
* **Framework:** React (Vite)
* **Styling:** Tailwind CSS
* **Image Generation:** `html2canvas` (または `modern-screenshot`)

---

## 2. データ構造 (Schema)

LocalStorageおよびアプリケーションの状態（State）で管理するオブジェクトの定義。

### ① 試合一覧インデックス (`basket_game_list`)
```typescript
type GameSummary = {
  gameId: string;       // UUIDv4 または 'game_タイムスタンプ'
  date: string;         // '2026-06-27'
  homeTeamName: string;
  awayTeamName: string;
  homeScore: number;
  awayScore: number;
  status: 'SETUP' | 'IN_PROGRESS' | 'FINISHED';
};
type GameList = GameSummary[];

```

### ② 試合詳細データ (`basket_game_detail_[gameId]`)

```typescript
type Player = {
  id: string;       // 'h1', 'h2'... / 'a1', 'a2'...
  number: string;   // 背番号
  name: string;     // 選手名
};

type ActionType = 'FT' | '2P' | '3P' | 'AND_ONE_2P' | 'AND_ONE_3P';

type ActionLog = {
  id: string;       // ログの一意識別子
  period: number;   // 記録されたQ (1, 2, 3...)
  timestamp: number;
  team: 'home' | 'away';
  playerId: string;
  type: ActionType;
  points: number;   // 1, 2, 3, 3, 4
};

type GameDetail = {
  gameId: string;
  currentPeriod: number;
  teams: {
    home: { name: string; players: Player[] };
    away: { name: string; players: Player[] };
  };
  actionLogs: ActionLog[];
};

```

---

## 3. 画面遷移とコンポーネント構成

```
[Dashboard (一覧)] ──(新規作成)──> [Setup (登録)] ──(開始)──> [Game (記録)] ──(終了)──> [Result (結果)]
       ^                                                                                   │
       └─────────────────────────────(過去の試合タップ)────────────────────────────────────┘

```

### ① DashboardScreen（試合一覧画面）

* **機能:** 過去の試合履歴を一覧表示。進行中（`IN_PROGRESS`）があれば「再開」、終了済（`FINISHED`）なら「結果確認」へ。
* **UI:** 「新規試合を記録」ボタン、過去の試合カードリスト。

### ② SetupScreen（簡易登録画面）

* **機能:** 両チームのチーム名、および選手（背番号・名前）の登録。
* **UI:** ホーム/アウェイそれぞれの入力フォーム。入力情報は即座に `GameDetail` として新規生成される。

### ③ GameScreen（試合記録画面）

* **機能:** リアルタイムのスコア入力、クォーター管理、Undo処理。
* **UI:**
* **ScoreBoard:** 現在のトータルスコア（大文字）と、Qごとのランニングスコア（表形式）。
* **PeriodController:** 「第1Q終了（次へ）」ボタン、および「試合終了」ボタン。
* **RosterPanel（ホーム/アウェイ並列）:** 登録選手全員のボタンが常時出しっぱなし。タップするとアクティブ状態（選択中）になる。
* **ActionPanel:** 「FT(1点)」「2P(2点)」「3P(3点)」「And-One(3点/4点)」のボタン。選手選択後にこれらを押すとログが生成される。
* **UndoButton:** 直近のログを1件削除するボタン。



### ④ ResultScreen（結果・シェア画面）

* **機能:** 詳細スタッツの閲覧、およびSNS用画像生成。
* **UI:**
* **StatsTable（Q別詳細表示）：** 選手ごとに「1Q | 2Q | 3Q | 4Q | FT | 2P | 3P | Total」が横並びになったスコアシート。
* **ShareCard:** SNS共有用の正方形（1:1）コンポーネント。画面上は見栄え良く配置し、背後で `html2canvas` のターゲットにする。



---

## 4. 主要ロジック・アルゴリズム

### ① Undo（1手戻る）処理

`actionLogs`（配列）の末尾から1件削除する。

```typescript
const handleUndo = () => {
  if (gameDetail.actionLogs.length === 0) return;
  
  // 末尾のログを除外した新しい配列を作成
  const updatedLogs = gameDetail.actionLogs.slice(0, -1);
  setGameDetail({ ...gameDetail, actionLogs: updatedLogs });
  
  // ※この後、自動的にLocalStorageへ同期、トータルスコア等も再計算される
};

```

### ② クォーター（Q）別・個人スタッツの算出ロジック

各選手のスタッツテーブルを描画する際、`actionLogs` をフィルター・集計してリアルタイムにマトリクス（表）を生成する。

* **特定選手 $P$ の第 $N$ クォーターの得点:**
`actionLogs` から `playerId === P` かつ `period === N` のログを抽出し、`points` の合計を算出。
* **特定選手 $P$ のシュート別成功数:**
`type` が `FT` や `2P`, `3P` に一致する件数をカウント。※And-Oneのアクションもそれぞれの加算分として判定に含める。

### ③ SNS特化型（1:1）画像生成ロジック

CSSで `width: 1080px; height: 1080px;`（またはレスポンシブな正方形アスペクト比）のコンポーネントを対象に、ライブラリを用いてCanvasを生成・ダウンロードさせる。

```typescript
import html2canvas from 'html2canvas';

const downloadResultImage = async () => {
  const element = document.getElementById('sns-share-card');
  if (!element) return;
  
  const canvas = await html2canvas(element, {
    scale: 2, // 画質向上のため2倍サイズでキャプチャ
    useCORS: true
  });
  
  const image = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `${gameDetail.teams.home.name}_vs_${gameDetail.teams.away.name}_Result.png`;
  link.href = image;
  link.click();
};

```

---

## 5. デザイン・レイアウトの考慮事項（SNS用カード）

正方形の画像の中に、以下の情報をバランス良く配置する。

* **上部:** 「GAME RESULT」のタイポグラフィ、試合日付。
* **中央:** 両チーム名（大きなフォント）と、中央にドンと大きく「82 - 78」のような最終スコア。その下に「WINNER: [チーム名]」のバッジ。
* **下部:** Qごとのランニングスコアのミニテーブル、および両チームの「本日のリーディングスコアラー（最多得点者）」を1名ずつピックアップして名前と得点を記載。
