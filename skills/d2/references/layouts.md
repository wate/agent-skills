レイアウトエンジン
=========================

レイアウトエンジンの選択
-------------------------

3つのレイアウトエンジンが利用可能です。

### dagre(デフォルト)

- 階層型レイアウト
- Graphviz DOTアルゴリズムベース
- 高速動作
- 方向性のあるグラフ向き
- 2018年に開発が止まっている
- 図が階層でなくても階層で配置し、折れ曲がる接続は直角でなく曲線になる
- 間隔は`vars.d2-config.data`の`dagre-nodesep`(同じ段の図形の間、既定60)で指定します
- 接続の間隔は`dagre-edgesep`(既定20)で指定します
- 間隔の単位はピクセルです(v0.10.0から)
- 1つのレイアウトの図につき、図形1,024個・接続1,024本までです(v0.10.0から)
- 超える場合は`grid-columns`で並べるか、ボード(`layers`など)に分けます

### ELK

- 成熟したレイアウトエンジン
- アカデミックな研究チームによる継続的メンテナンス
- より複雑なレイアウトに対応
- 接続は既定で直角に引く(`elk-edgeRouting: orthogonal`)
- `vars.d2-config.data`の`elk-algorithm`で配置の型を選べます(v0.10.0から)
    - 既定は`layered`(階層)です
    - ほかに`force`・`stress`・`mrtree`(木)・`radial`(放射状)があります
- 1つのレイアウトの図につき、図形1,024個・接続1,024本までです(v0.10.0から)
- 超える場合は`grid-columns`で並べるか、ボード(`layers`など)に分けます

### TALA

- D2の本体に組み込まれている(D2と同じMPL-2.0で利用可能)
- ソフトウェアアーキテクチャ図を想定して設計された直交(orthogonal)レイアウト
- ホワイトボードのような配置を取り、階層型エンジンが苦手とする非階層の構成図を得意とします
- 対称性、コンテナの扱い、ラベル位置の自動調整を考慮する
- `top`/`left`による座標固定、コンテナ単位の`direction`指定に対応する

#### TALAのトレードオフ

- アルゴリズムにランダム性があります
- 既定では3つのシードを試し、もっとも良い結果を採用します
- ノードやラベルをひとつ追加するだけで、配置は大きく変わります
- 長く流れるDAGの表現はdagre/ELKの方が安定する
- 図が大きくなるほど、実行時間は非線形に増えます
- 再現性を確保したい場合はシードを指定する(`d2 --layout tala --tala-seeds 44 input.d2 output.svg`)

**注記**: 導入済みバージョンで利用可能かどうかは`d2 layout`で確認できます。
`tala (built-in)`と表示されれば追加インストールは不要です。
v0.9.0より前の版では、TALAは別にインストールするクローズドソースのレイアウトエンジンでした。

レイアウトエンジンの指定
-------------------------

```d2
vars: {
    d2-config: {
        layout-engine: tala  # elk, dagre, tala
    }
}
```

エンジンごとの設定は、`vars.d2-config.data`に書きます。
名前は、`d2 layout <エンジン名>`(例: `d2 layout elk`)で出るフラグの名前から`--`を除いたものです。
図の中の設定は、コマンドのフラグより優先されます。

```d2
vars: {
    d2-config: {
        layout-engine: elk
        data: {
            elk-algorithm: radial
        }
    }
}
```

CLIフラグまたは環境変数でも指定できます。

```bash
# フラグ
d2 --layout=elk input.d2

# 環境変数
D2_LAYOUT=elk d2 input.d2
```

図のレイアウト種別(layout)
--------------------------

`layout`を図かコンテナに書くと、その範囲の配置の型を選べます(v0.12.0から)。
`layout-engine`(dagre・ELK・TALA)とは別の指定です。

- `layout: sequence`: シーケンス図
- `layout: grid`: グリッド図
- `layout: orthogonal`: 直交配置(TALAが必要)
- `layout: hierarchical`: 階層配置(TALAが必要)
- `layout: cycle`: 循環配置(TALAが必要)

`layout`を省略した場合は、`layout-engine`の配置に任せます。
TALAでは、`layout`を省略すると`auto`になり、見やすい配置を選びます。

レイアウトエンジン固有の機能
----------------------------

### near(オブジェクトへの配置)

- TALA: オブジェクト指定可能
- dagre/ELK: 定数のみ(top-left等)。図形を指定すると、描画がエラーで止まる

### width/heightのコンテナへの適用

- ELK: 対応
- TALA: 対応
- dagre: 非対応(指定すると描画がエラーで止まる)

### top/leftによる位置固定

- TALA: 対応
- その他: 非対応

### 祖先-子孫間の接続

- dagre: 非対応(接続すると描画がエラーで止まる)
- ELK/TALA: 対応

### コンテナごとのdirection指定

- TALA: 対応
- dagre/ELK: 非対応(グローバル指定のみ)

direction指定
-------------------------

### グローバル方向

```d2
direction: right  # up, down, right, left
```

### コンテナごとの方向(TALAのみ)

```d2
vars: {
  d2-config: {
    layout-engine: tala
  }
}

direction: down
a -> b -> c

b: {
  direction: right
  1 -> 2 -> 3
}

a: {
  direction: left
  foo -> bar
}
```

使用上の注意
-------------------------

- 雛形(`assets/`)がある図は、雛形の`layout-engine`の指定に従う
- 雛形のない図は、ELKを既定にする
- dagreは、階層の図を素早く描く場合にとどめる
- 非階層のアーキテクチャ図や、座標・方向を意図どおりに制御したい場合はTALAを試す
- 長く流れるDAGはdagre/ELKの方が安定する
- 配置が気に入らない場合は`--tala-seeds`で別のシードを試す
- dagre/ELKではグローバル方向指定のみ対応(コンテナごとの指定はTALAのみ)
