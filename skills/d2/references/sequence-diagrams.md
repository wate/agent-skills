シーケンス図
=========================

基本構文
-------------------------

```d2
layout: sequence

alice -> bob: メッセージ
bob -> alice: 返信
```

`layout: sequence`でシーケンス図を宣言します(v0.12.0から)。
`shape: sequence-diagram`はv0.12.0で非推奨になり、D2 1.0で削除されます。
新しく書くときは`layout: sequence`を使います。
旧`sequence_diagram`はレイアウト互換のため残っていますが、非推奨の警告が出ます。

アクターは、最初に使われた順に左から右へ並びます。
左に置きたいアクターは、最初のメッセージより前に宣言します。
メッセージは、書いた順に上から下へ並びます。
待ちは`--`で表します。

```d2
layout: sequence

Shop -> Bank: 承認依頼
Shop -- Bank: 2秒待ち
Bank -> Shop: 承認 {
  style.stroke-dash: 3
}
```

コンテナに`layout: sequence`を書くと、そのコンテナだけシーケンス図として扱えます。
外側の図からアクターへ接続できます。

```d2
checkout: Checkout {
  layout: sequence
  Buyer -> Shop: 購入
  Shop -> Buyer: 領収書
}
queue: Email queue {shape: queue}
checkout.Shop -> queue
```

レイアウトの設定
-------------------------

`layout: sequence`にオプションを書きます。

```d2
layout: sequence {
  numbered: paired
  mirrored: true
  gap: 48
}
```

### 番号

`layout: sequence`は、既定でメッセージに番号を振ります。
待ち(`--`)には番号を振りません。

| 値                     | 表示                             |
| ---------------------- | -------------------------------- |
| `paired`(既定)・`true` | 呼び出しは塗り、破線の返信は枠   |
| `filled`               | 塗りつぶし                       |
| `tinted`               | 薄い背景                         |
| `inline`               | メッセージのラベルに番号を付ける |
| `false`                | 番号なし                         |

番号を消す場合は`layout: sequence {numbered: false}`と書きます。
`layout.numbered: false`のように後から指定することもできます。

### ヘッダーの繰り返し

`mirrored: true`で、図の下部にもアクターのヘッダーを出します。
途中の位置でアクターを繰り返す場合は`shape: sequence-diagram-checkpoint`を置きます。
1人だけ繰り返す場合は、`Buyer.again: {shape: actor}`と書きます。

### 間隔

- `gap`: 縦横の間隔(ピクセル)
- `horizontal-gap`: アクター間の間隔
- `vertical-gap`: メッセージ間の間隔

メッセージごとに`vertical-gap`を指定すると、そのメッセージの到着からの間隔になります。

### 列に収める

`d2 --sequence-width 640`または環境変数`D2_SEQUENCE_WIDTH`で、図の幅を指定できます。
メッセージのラベルと注記を折り返します。
収まらない場合は警告が出て、図は広がります。

参加者とメッセージのグループ
----------------------------

### 参加者グループ

`shape: actor-group`で参加者をまとめ、見出しを付けられます。
まとめた参加者は`Shop.Orders`のようにフルパスで参照します。

```d2
layout: sequence

App
Shop: {
  shape: actor-group
  Orders
  Stock
}

App -> Shop.Orders: 購入
```

### メッセージグループ

`shape: edge-group`でメッセージのまとまりに枠と見出しを付けます。
`shape: edge-group`を付けないコンテナは、枠ではなくアクターとして扱われます。

```d2
layout: sequence

alice
bob

auth: {
  shape: edge-group
  label: 認証

  alice -> bob: 要求
  bob -> alice: 応答
}
```

### 分岐フレーム

`branched: true`で、条件分岐の枠を表せます。
分岐ごとにコンテナを分け、その中にメッセージを書きます。
枠に`numbered: true`を付けると、分岐ごとに`2a`、`2b`のように番号を振ります。
番号は、いちばん長い分岐の後から続きます。

```d2
layout: sequence

Shop
Bank
Buyer
Shop -> Bank: 支払い
result: 支払い {
  shape: edge-group {branched: true; numbered: true}
  accepted: 承認 {
    Bank -> Shop: 請求
    Shop -> Buyer: 領収書
  }
  failed: 拒否 {
    Bank -> Shop: 拒否
    Shop -> Buyer: 別のカードを案内
  }
}
Shop -> Bank: 切断
```

### アクターの寿命

既定では、アクターは図の全体に存在します。
`Worker.create`へメッセージを送ると途中から始まり、`Worker.delete`へ送ると終わります。
分岐の中で作成と削除を書くと、その分岐だけに表示されます。

```d2
layout: sequence

Camera
Pipeline
Worker

Camera -> Pipeline: フレームを送信
decision: フレームを確認 {
  shape: edge-group {branched: true}
  found: 新しい対象 {
    Pipeline -> Worker.create: 開始
    Pipeline -> Worker.scan: 計測
    Worker.scan -> Pipeline: 結果 {style.stroke-dash: 3}
    Pipeline -> Worker.delete: 終了
    Pipeline -> Camera: 検出 {style.stroke-dash: 3}
  }
  none: 対象なし {
    Pipeline -> Camera: 未検出 {style.stroke-dash: 3}
  }
}
```

`Worker.create`と`Worker.delete`という名前の通常のスパンを使う場合は、`Worker."create"`のように引用符で囲みます。

主要機能
-------------------------

### スパン(Activation Box)

アクターの子に接続すると、スパン(実行中の期間)を表せます。
スパンはネストできます。

```d2
layout: sequence

Web
API
Mobile
API.read: 読み取り {style: {fill: "#bdd9ff"; stroke: "#054897"}}
API.save: 保存 {style: {fill: "#f8c79a"; stroke: "#b4640a"}}

Web -> API.read: プロフィールを取得
Mobile -> API.save: アバターを変更
API.read -> Web: プロフィール {style.stroke-dash: 3}
API.save -> Mobile: 保存完了 {style.stroke-dash: 3}
```

### セルフメッセージ

アクターは、自分自身やスパンへメッセージを送れます。
`source-arrowhead`と`target-arrowhead`を付けると、入出力に別のラベルを付けられます。

```d2
layout: sequence

Shop -> Shop.audit: 注文を確認 {
  source-arrowhead: ID
  target-arrowhead: 有効
}
Shop.audit -> Bank: 承認
```

### 注記

`shape: page`の子をアクターかスパンに付けると、注記を置けます。
隣り合うアクターに同じキーで書くと、1つの注記をまたがせられます。

```d2
layout: sequence

App
Shop
Bank

App -> Shop: 注文
Shop -> Bank: 予約
Bank -> Shop: 保留 {style.stroke-dash: 3}
Shop.expiry: "保留は正午に終了" {shape: page}
Bank.expiry: {shape: page}
Shop -> App: 予約完了 {style.stroke-dash: 3}
```

メッセージに注記を付ける場合は、`annotation`を使います(alpha版の機能です)。

```d2
layout: sequence

Client -> Server: 注文
Server -> Client: 201 {
  style.stroke-dash: 3
  annotation: 2秒でタイムアウト
}
```

### 待ち

`A -- B`で、2者の間に待ちを入れます。
1者だけ待たせる場合は、`App -- App: 5秒後に再試行`のように自分自身へつなぎます。

```d2
layout: sequence

App -> Service: レポートを依頼
Service -> App: 処理中 {style.stroke-dash: 3}
App -- App: 5秒後に再試行 {vertical-gap: 0}
Service -> Service: レポートを作成 {icon.shape: diamond}
App -> Service: レポートを取得
Service -> App: 完了 {style.stroke-dash: 3}
```

### 傾き・並列・順不同のメッセージ

メッセージに`height`を付けると、届くまでの時間をピクセルで表せます。
`vertical-gap`は、メッセージの到着からの間隔です。
`vertical-gap: 0`を付けると、次のメッセージを同時に送れます。
負の`vertical-gap`を付けると、メッセージの到着前に次のメッセージを送れます。

| `vertical-gap` | 次の操作を始める時点             |
| -------------- | -------------------------------- |
| 省略           | すべてのメッセージが到着してから |
| 正の値         | 到着からそのピクセル数だけ後     |
| `0`            | 到着した時点                     |
| 負の値         | 到着前(メッセージの`height`まで) |

```d2
layout: sequence {horizontal-gap: 156}

Buyer -> Store: 注文
Store -> Buyer: 発送 {
  height: 120
  vertical-gap: -80
}
Buyer -> Store: キャンセル {
  height: 120
}
Store -> Buyer: 間に合わない {
  style.stroke-dash: 3
}
```

### イベント

アクターのライフラインに図形を置くと、タイムアウトなどのイベントを表せます。
イベントは、起きる位置に書きます。

```d2
layout: sequence

Client
Server
Client.limit.style: {
  fill: gold
  font-color: black
}
Client -> Server: 取得
Server -> Client: 結果 {
  height: 180
  vertical-gap: -90
}
Client.limit: タイムアウト {
  shape: diamond
}
Client -> Client: 破棄
```

### 失われたメッセージ

`target-arrowhead.shape: cross`で、届かなかったメッセージを表せます。
`width`で、消えるまでに届く距離を指定します。
逆向きの矢印(`Client <- Server`)の場合は、`source-arrowhead.shape: cross`を使います。

```d2
layout: sequence

Client -> Server: 注文
Server -> Client: 201 {
  style.stroke-dash: 3
  target-arrowhead.shape: cross
  width: 90
}
Client -- Client: タイムアウト
Client -> Server: 再送
Server -> Client: 保存済み
```

### ライフライン

アクターの下に引く縦線はライフラインです。
アクターの`style.stroke`と`style.stroke-dash`を引き継ぎます。

```d2
layout: sequence {mirrored: true}

Buyer: {shape: person}
Shop.style: {stroke: teal; stroke-dash: 0}

Buyer -> Shop: 座席を予約
Shop.hold: 保留 {shape: diamond}
Buyer -> Shop: 支払い
Shop -> Buyer: チケット {style.stroke-dash: 3}
```

### メッセージラベル

メッセージのラベルには、Markdown・コード・LaTeX・アイコンを使えます。

```d2
layout: sequence

App -> API: |md
  **POST /orders**
|
API -> App: |json
  {"status": "created"}
| {style.stroke-dash: 3}
```

### メッセージの参照

フレームや分岐の中のメッセージは、パスで参照します。

```d2
layout: sequence

Shop
Bank
Buyer
Shop -> Bank: 支払い
result: 支払い {
  shape: edge-group {branched: true}
  accepted: 承認 {
    Bank -> Shop: 請求
    Shop -> Buyer: 領収書
  }
}
result.accepted.(Bank -> Shop)[0].style.stroke: teal
```

### 出力

`d2 in.d2 out.txt`で、ASCIIのテキストとして出力できます。
`--ascii-mode standard`を付けると、装飾のないASCIIになります。

重要なルール
-------------------------

### スコープルール

シーケンス図内では、アクターとメッセージが同じスコープを共有します。
枠(`shape: edge-group`)の中からも、トップレベルのアクターを参照できます。

```d2
layout: sequence

alice: Alice
bob: Bobby

talk1: {
  shape: edge-group
  alice -> bob: hi
  bob -> alice: hello
}

talk2: {
  shape: edge-group
  # 同じaliceとbobを参照
  alice -> bob: bye
}
```

### 順序ルール

定義順序が表示順序になります。

- アクターの定義順序 -> 左から右への配置順序
- メッセージの定義順序 -> 上から下への表示順序

```d2
layout: sequence

# アクター順序を明示的に定義
a; b; c; d

# メッセージは定義順に表示
c -> d
d -> a
b -> d
```

カスタマイズ
-------------------------

### メッセージのスタイル

```d2
layout: sequence

scorer.t -> itemResponse.t: getItem()
scorer.t <- itemResponse.t: item {
    style.stroke-dash: 5
}
```

### アクターのシェイプ

```d2
layout: sequence

scorer: {
    shape: person
}
```

用語対応
-------------------------

| D2での呼称 | 他ツールでの呼称                         |
| ---------- | ---------------------------------------- |
| Actor      | Participant                              |
| Span       | Activation Box, Lifespan, Activation Bar |
| Group      | Fragment, Edge Group, Frame              |

ベストプラクティス
-------------------------

- 枠(`shape: edge-group`)を使う場合は、アクターをトップレベルで先に定義
- 順序制御が必要な場合は、アクター定義を先頭に記述
- スパンを使ってメッセージ処理の期間を視覚化
- ノートで補足説明を追加
- セルフメッセージで内部処理を表現

生成手順
-------------------------

システム向け(API連携・サービス間)と業務向け(業務プロセス)の2つの用途を扱います。

### 1. 入力の分析

入力から参加者とやり取りを抽出します。

- システム向け: システムアーキテクチャ、API仕様からコンポーネントとメッセージを抽出します
    - 依頼された処理の範囲に絞り、画面の操作や電話などの人の作業は入れません。人の関わる流れは業務向けで描きます
    - 依頼で示されていない資料から、手順を足しません
- 業務向け: 業務プロセス、アクター、操作順序から担当者とやり取りを抽出します

### 2. アクターの判定

- アクターは`shape: person`などで種別を区別します
- グループを使用する場合は、アクターをトップレベルで事前定義します

### 3. メッセージの並べ方

- アクターの定義順を左から右への配置順とします
- メッセージの定義順を上から下への表示順とします
- メッセージのまとまりには`shape: edge-group`で枠と見出しを付けます
- 処理期間はスパンで表現します
- 補足はノートで追加します

### 4. 出力

- システム向けの出力先は`docs/system/{機能}_sequence.d2`を既定値とします
- 業務向けの出力先は`docs/workflow/{業務プロセス}_sequence.d2`を既定値とします
- 呼び出し元の指示がある場合は、その出力先を優先します

出力サンプル
-------------------------

- [システムシーケンス図のサンプル](../assets/system_sequence_example.d2)
- [業務プロセスシーケンス図のサンプル](../assets/workflow_sequence_example.d2)

出力前に必ずサンプルを参照し、書式を一致させてください。
