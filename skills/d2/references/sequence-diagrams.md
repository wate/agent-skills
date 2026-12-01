シーケンス図
=========================

基本構文
-------------------------

```d2
shape: sequence-diagram

alice -> bob: メッセージ
bob -> alice: 返信
```

`sequence-diagram`はv0.10.1で加わったv2の図形です。
旧`sequence_diagram`はレイアウト互換のため残っていますが、非推奨の警告が出ます。
D2 1.0より前に`sequence-diagram`へ移行します。

v2の機能
-------------------------

### 参加者グループ

`shape: actor-group`で参加者をまとめ、見出しを付けられます。

```d2
shape: sequence-diagram

internal: {
    shape: actor-group
    label: 社内

    alice: Alice
    bob: Bob
}

alice -> bob: メッセージ
```

### メッセージグループ

`shape: edge-group`でメッセージのまとまりに枠と見出しを付けます。
旧版のグループは、この図形を付けないと枠として扱われません。

```d2
shape: sequence-diagram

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

```d2
shape: sequence-diagram

alice
bob

check: {
    shape: edge-group
    branched: true

    alice -> bob: 判定
}
```

### 番号付きメッセージ

`numbered: true`で、メッセージに順番を振ります。

```d2
shape: sequence-diagram
numbered: true

alice -> bob: 受付
bob -> alice: 完了
```

### ヘッダーの繰り返し

`mirrored: true`で、図の下部にも参加者のヘッダーを出します。
長い図で、メッセージと参加者の対応を追いやすくします。

```d2
shape: sequence-diagram
mirrored: true

alice -> bob: メッセージ
```

### 時刻列の注記

`shape: page`で、参加者の列に注記を置けます。

```d2
shape: sequence-diagram

alice -> bob: メッセージ

note: {
    shape: page
    alice."9:00 受付開始"
}
```

重要なルール
-------------------------

### スコープルール

シーケンス図内では、子要素が同じスコープを共有します。

```d2
office: {
    shape: sequence-diagram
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
}
```

### 順序ルール

定義順序が表示順序になります。

- アクター(参加者)の定義順序 -> 左から右への配置順序
- メッセージの定義順序 -> 上から下への表示順序

```d2
shape: sequence-diagram

# アクター順序を明示的に定義
a; b; c; d

# メッセージは定義順に表示
c -> d
d -> a
b -> d
```

主要機能
-------------------------

### スパン(Activation Box)

ネストしたオブジェクトで開始と終了を表現します。

```d2
shape: sequence-diagram

alice.t1 -> bob
alice.t2 -> bob.a
alice.t2.a -> bob.a
alice.t2.a <- bob.a
alice.t2 <- bob.a
```

### グループ(Fragment)

メッセージのサブセットをラベル付けします。

```d2
shape: sequence-diagram

# アクターを事前定義(グループ使用時は必須)
alice
bob

shower thoughts: {
    alice -> bob: メッセージ1
    alice -> bob: メッセージ2
}

life advice: {
    bob -> alice: メッセージ3
}
```

**注意**: グループ内で参照するアクターは、トップレベルで事前に定義する必要があります。

### ノート

アクターにネストした接続なしのオブジェクトとして表現します。

```d2
shape: sequence-diagram

alice -> bob

bob."ノートの内容"

important: {
    bob."別のノート"
}
```

### セルフメッセージ

```d2
shape: sequence-diagram

father -> father: 内的葛藤
```

カスタマイズ
-------------------------

### メッセージのスタイル

```d2
shape: sequence-diagram

scorer.t -> itemResponse.t: getItem()
scorer.t <- itemResponse.t: item {
    style.stroke-dash: 5
}
```

### ライフラインのスタイル

アクターの`stroke`と`stroke-dash`がライフライン(縦線)に継承されます。

```d2
shape: sequence-diagram

alice -> bob: メッセージ

alice.style: {
    stroke: red
    stroke-dash: 0
}
```

### アクターのシェイプ

```d2
shape: sequence-diagram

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

- グループを使用する場合は、アクターを明示的に事前定義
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
