# チャットワーク返信アシスタント

日本のIT企業で働く外国人エンジニア向けのChatwork返信文生成ツールです。
受信メッセージと丁寧レベルを選択するだけで、AIが適切な日本語の返信文を生成します。

## 機能

- 受信メッセージの貼り付け入力
- 丁寧レベルの選択（普通・丁寧・とても丁寧）
- Gemini 2.5 Flash による返信文生成
- ワンクリックでクリップボードにコピー
- テンプレート管理（保存・一覧・入力欄への挿入・削除）
- 履歴管理（自動保存・一覧・再表示・削除）

## ローカル起動手順

### 1. 事前準備

**Google AI Studio でAPIキーを取得**

1. [Google AI Studio](https://aistudio.google.com/) にアクセスしてログイン
2. 「Get API key」からAPIキーを発行する

**Vercel CLI をインストール**

```bash
npm i -g vercel
```

### 2. 環境変数を設定

```bash
cp .env.example .env
```

`.env` を開き、取得したAPIキーを設定する：

```
GEMINI_API_KEY=your_api_key_here
```

### 3. ローカルサーバーを起動

```bash
vercel dev
```

ブラウザで `http://localhost:3000` を開く。

> `vercel dev` は `.env` を自動で読み込み、`api/` 配下のサーバーレス関数もローカルで動作させます。

## Vercel へのデプロイ

### 1. Vercel にログイン

```bash
vercel login
```

### 2. 環境変数を登録

```bash
vercel env add GEMINI_API_KEY
```

プロンプトに従い、APIキーとデプロイ環境（Production / Preview / Development）を選択する。

### 3. デプロイ

```bash
vercel --prod
```

## ファイル構成

```
chatwork-reply-assistant/
├── api/
│   └── generate.js       # Vercel Serverless Function（Gemini API プロキシ）
├── js/
│   ├── storage.js        # localStorage 抽象化レイヤー
│   ├── templates.js      # テンプレート管理
│   └── history.js        # 履歴管理
├── index.html            # メイン画面
├── style.css             # カスタムスタイル
├── script.js             # フロントエンドロジック
├── package.json
├── .env                  # ローカル用環境変数（git管理外）
└── .env.example          # 環境変数テンプレート
```

## 技術スタック

| 領域 | 技術 |
|------|------|
| フロントエンド | HTML5, Vanilla JS, Tailwind CSS |
| バックエンド | Vercel Serverless Functions (Node.js) |
| AI | Google Gemini 2.5 Flash |
| デプロイ | Vercel |
