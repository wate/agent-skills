SQLテーブル図
=========================

基本構文
-------------------------

```d2
my_table: {
    shape: sql-table

    id: int {constraint: primary-key}
    name: varchar(255)
    created_at: timestamp
}
```

各キーがテーブルの行(フィールド)を定義します。

- キー名: フィールド名
- 値: データ型
- `constraint`: SQL制約

`sql-table`はv0.10.1で推奨になった名前です。
旧`sql_table`も受け付けますが非推奨の警告が出るため、D2 1.0より前に入れ替えます。

制約の記法
-------------------------

### 短縮表記

以下は自動的に短縮されます。

| 完全記法    | 短縮記法 |
| ----------- | -------- |
| primary-key | PK       |
| foreign-key | FK       |
| unique      | UNQ      |

`primary_key`と`foreign_key`のアンダースコア表記も受け付けますが、非推奨の警告が出ます。
新しく書くときはハイフン表記を使います。

### 制約の指定

```d2
my_table: {
    shape: sql-table

    id: int {constraint: primary-key}
    email: varchar {constraint: unique}
    user_id: int {constraint: foreign-key}
}
```

### 複数制約

```d2
my_table: {
    shape: sql-table

    id: int {
        constraint: [primary-key; unique]
    }
}
```

### 認識されない制約

認識されない制約は短縮されずにそのまま表示されます。

複合主キー
-------------------------

`primary-key`に列名をセミコロン区切りで並べると、複数の列を主キーにできます。

```d2
order_items: {
    shape: sql-table
    primary-key: [tenant_id; order_id; line_no]

    tenant_id: int
    order_id: int
    line_no: int
    amount: int
}
```

- 主キーの並びで隣接する列は、1つの`PK`ラベルを共有します
- 離れた列や順序が前後する列は、番号付きの`PK`ラベルで表示されます
- `primary-key: []`と書くと、継承した主キーを解除できます

単一の主キーは列の`constraint`、複数の列にまたがる主キーは`primary-key`にそろえると読みやすくなります。

外部キー接続
-------------------------

### 基本的な外部キー

```d2
objects: {
    shape: sql-table
    id: int {constraint: primary-key}
    disk_id: int {constraint: foreign-key}
}

disks: {
    shape: sql-table
    id: int {constraint: primary-key}
}

objects.disk_id -> disks.id
```

### レイアウトエンジンによる違い

- TALA/ELK: 接続が正確な行を指す
- dagre: テーブル全体への接続

コンテナへのネスト
-------------------------

sql-tableは他のシェイプと同様にコンテナにネスト可能です。

```d2
cloud: {
    disks: {
        shape: sql-table
        id: int {constraint: primary-key}
    }

    blocks: {
        shape: sql-table
        id: int {constraint: primary-key}
        disk: int {constraint: foreign-key}
    }

    blocks.disk -> disks.id
}
```

予約語のエスケープ
-------------------------

予約語をフィールド名として使用する場合は引用符で囲みます。

```d2
my_table: {
    shape: sql-table
    "label": string
    "style": text
}
```

スタイル適用
-------------------------

### fill/strokeの特殊な挙動

- `fill`: ヘッダーに適用
- `stroke`: ボディに適用
- `font-color`: ヘッダーテキストのみ

```d2
my_table: {
    shape: sql-table
    id: int {constraint: primary-key}

    style: {
        fill: "#3498db"        # ヘッダー背景
        stroke: "#e8f5e9"      # ボディ背景
        font-color: white      # ヘッダーテキスト色
    }
}
```

ベストプラクティス
-------------------------

- ER図作成にはsql-tableを使用
- 制約は標準的な名称を使用(PK/FK/UNQ等)
- 外部キーは明示的に行レベルで接続
- TALA/ELKを使用すると行への正確な接続が可能
- テーマを活用してボディの色を統一
