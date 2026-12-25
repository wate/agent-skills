コーディング規約の収集と統合
============================

基本方針
-------------------------

人が設定ファイルを開かなくても、この文書だけで決まりが分かるようにします。
設定ファイルの値を具体的に書き、「詳細は設定ファイルを参照」だけで済ませません。
AIは、載っているコマンドを使って、書いたものをチェックします。

対象のLinter設定
-------------------------

### EditorConfig

- `.editorconfig`

### Markdownlint

- `.markdownlint.yml`
- `.markdownlint.yaml`
- `.markdownlint.json`

### PHP

- `phpcs.xml`
- `phpstan.neon`
- `phpstan.neon.dist`
- `phpstan.dist.neon`
- `.php-cs-fixer.dist.php`
- `.php-cs-fixer.php`

### Prettier

- `.prettierrc`
- `.prettierrc.*`

### ESLint

- `.eslint.config.js`
- `.eslintrc`
- `.eslintrc.*`
- `package.json`の`eslintConfig`セクション

### Stylelint

- `stylelint.config.js`
- `.stylelintrc`
- `.stylelintrc.*`
- `package.json`の`stylelint`セクション

### yamllint

- `.yamllint`
- `.yamllint.yml`
- `.yamllint.yaml`

### textlint

- `.textlintrc`
- `.textlintrc.*`

### Ansible-lint

- `.ansible-lint`
- `.ansible-lint.yml`
- `.ansible-lint.yaml`

### Ruby

- `.rubocop.yml`
- `.rubocop_todo.yml`

基本ルール
-------------------------

EditorConfigを起点に、次を整理します。

- 文字コード
- 改行コード
- インデントの種類と幅
- 行末スペースの扱い
- ファイル末尾の改行

コマンド
-------------------------

言語や道具ごとの節に、チェックするコマンドと、自動で直すコマンドを書きます。

- `composer.json`・`package.json`の`scripts`、`Taskfile.yml`などで定義されたコマンドを優先します。
- 定義がなく、道具が依存パッケージに入っている場合は、直接呼ぶコマンド(例: `yarn prettier --check {ファイル}`)を書きます。
- 直接呼ぶコマンドの対象は`{ファイル}`と書きます。`.`を対象にすると、自動修正が関係のないファイルまで書き換えるためです。
- 自動で直すコマンドがない道具は、チェックするコマンドだけを書きます。
- 実行できるコマンドを確かめられない道具は、コマンドを書かずに報告します。

言語別規約
-------------------------

言語ごとに、設定ファイルの内容を次の観点で整理します。

- 命名規則
- インデントと行長
- ファイル構成と名前空間
- 禁止・許可する構文
- 静的解析のレベル

言語間でルールが競合する場合は、より具体的な言語固有ルールを優先します。

制約
-------------------------

- 設定ファイルにない独自のルールは足しません。
- 書く人の書き方に関わらない、道具の内部の設定(ブートストラップのファイル、メモリの上限、カバレッジの対象など)は書きません。

品質確認
-------------------------

- すべてのLinter設定ファイルを反映したか。
- 言語間・ツール間でルールが矛盾していないか。
- 載せたコマンドは、すべてプロジェクトで定義されているか、入っている道具のものか。

エラーハンドリング
-------------------------

- 設定内容を解析できない: 解析できる部分だけを書き、不明部分は省略します。
- ルールが競合する: より具体的な言語固有ルールを優先します。
