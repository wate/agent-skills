寸法設定
=========================

基本構文
-------------------------

```d2
x: {
    width: 200
    height: 150
}
```

制約事項
-------------------------

### コンテナへの指定はレイアウトエンジンによる

コンテナは、ふつうは子要素に合わせて大きさが決まります。
コンテナへの`width`と`height`の指定は、ELKとTALAでだけ使えます。
dagreで指定すると、描画がエラーで止まります(下の「レイアウトエンジンとの相互作用」)。

### 対象シェイプ

以下のシェイプに適用できます。

- 基本シェイプ(rectangle, circle, oval等)
- image
- text
- sql-table
- class
- その他非コンテナシェイプ

使用例
-------------------------

### 画像サイズの制御

```d2
small jerry: "" {
    shape: image
    icon: https://example.com/jerry.jpg
    width: 200
    height: 200
}

big jerry: "" {
    shape: image
    icon: https://example.com/jerry.jpg
    width: 500
    height: 400
}

big jerry -> small jerry
```

### sql-tableの幅制御

```d2
users: {
    shape: sql-table
    width: 300

    id: int {constraint: primary-key}
    name: varchar(255)
}
```

レイアウトエンジンとの相互作用
------------------------------

v0.10.0で確かめた動きです(2026-11-28)。

### ELK

コンテナの`width`/`height`を指定でき、指定した大きさで描画されます。

### TALA

コンテナの`width`/`height`を指定でき、指定した大きさで描画されます。

### dagre

コンテナの`width`/`height`は使えません。
指定すると、`layout engine "dagre" does not support dimensions set on containers`のエラーで描画が止まります。

グリッド図との併用
-------------------------

グリッド図内の要素に`width`/`height`を指定すると、配置の制御が可能です。

```d2
grid-columns: 2

pod1: {
    width: 200
    height: 100
}

pod2: {
    width: 200
    height: 100
}
```

詳細は[grid-diagrams.md](grid-diagrams.md)を参照してください。

ベストプラクティス
-------------------------

- 画像サイズは明示的に指定して統一感を出す
- sql-tableやclassの幅は内容に応じて調整
- グリッド図内では`width`で要素を揃える
- コンテナには指定しない(子要素の調整で対応)
- 基本シェイプのサイズは必要な場合のみ指定
