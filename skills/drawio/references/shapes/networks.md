ネットワーク図形(高頻度)
=========================

概要
-------------------------

このファイルは、ネットワーク図形のうち利用頻度が高いものをまとめています。

ネットワーク図形(mxNetworks.js)
-------------------------------

`mxgraph.networks.*`名前空間で定義されるネットワーク図専用図形です。

### 主要な図形

- 図形名: `mxgraph.networks.server`です。
- 図形名: `mxgraph.networks.router`です。
- 図形名: `mxgraph.networks.switch`です。
- 図形名: `mxgraph.networks.firewall`です。
- 図形名: `mxgraph.networks.pc`です。
- 図形名: `mxgraph.networks.laptop`です。
- 図形名: `mxgraph.networks.mobile`です。

インフラ構成図で使う図形
-------------------------

[インフラ構成図の生成](../infra-diagram.md)で使う図形とグループ枠のstyleです。
どれもdraw.io本体で書き出して、表示を確かめてあります(2026-12-15、draw.io 32.8.0)。

### ノード

ネットワーク図形は、次の共通部分の末尾に図形名を足して使います。

```text
html=1;outlineConnect=0;fillColor=#CCCCCC;strokeColor=#6881B3;gradientColor=none;strokeWidth=2;verticalLabelPosition=bottom;verticalAlign=top;labelPosition=center;align=center;shape=mxgraph.networks.
```

- 利用者: `users;`(60×50)
- インターネット: `cloud;`(90×50)
- ロードバランサー: `load_balancer;`(100×30)
- サーバー・コンテナ: `server;`(50×80)
- ファイアウォール・WAF: `firewall;`(70×70)
- データベース: `storage;`(70×80)

ネットワーク図形にない種類は、基本図形を同じ色で描きます。

```text
html=1;fillColor=#CCCCCC;strokeColor=#6881B3;strokeWidth=2;verticalLabelPosition=bottom;verticalAlign=top;
```

次の図形名を、上の共通部分の前に足して使います。

- オブジェクトストレージ(70×70、口の開いたバケツの形)
    - `shape=trapezoid;perimeter=trapezoidPerimeter;fixedSize=1;size=12;flipV=1;`
- 関数(サーバーレス、70×50)
    - `shape=hexagon;perimeter=hexagonPerimeter2;fixedSize=1;`
- キュー(90×40、横向きの円柱)
    - `shape=mxgraph.flowchart.direct_data;`

### グループ枠

境界とネットワークは、`container=1`の四角で描き、中の要素の`parent`にその`id`を指定します。
ラベルは枠の左上に置きます。

```text
# クラウド
rounded=0;whiteSpace=wrap;html=1;container=1;dashed=1;dashPattern=8 4;fillColor=#fafafa;strokeColor=#616161;verticalAlign=top;align=left;spacingLeft=8;fontStyle=1;
# リージョン
rounded=0;whiteSpace=wrap;html=1;container=1;dashed=1;fillColor=none;strokeColor=#616161;verticalAlign=top;align=left;spacingLeft=8;
# ネットワーク(VPC・VNet)
rounded=0;whiteSpace=wrap;html=1;container=1;fillColor=#f1f8e9;strokeColor=#558b2f;verticalAlign=top;align=left;spacingLeft=8;
# サブネット・AZ
rounded=0;whiteSpace=wrap;html=1;container=1;dashed=1;fillColor=#ffffff;strokeColor=#558b2f;verticalAlign=top;align=left;spacingLeft=8;
```

### クラウド会社の図形

クラウド会社の図形は、セットによって書き方が違います。

- AWS: `shape=mxgraph.aws4.{サービス名};`
- GCP: `shape=mxgraph.gcp2.{サービス名};`
- Azure: `image;image=img/lib/azure2/{分類}/{サービス名}.svg;`

```text
# AWSのS3
shape=mxgraph.aws4.s3;fillColor=#7AA116;strokeColor=none;
# GCPのCloud Storage
shape=mxgraph.gcp2.cloud_storage;fillColor=#5184F3;strokeColor=none;
# AzureのStorage Account
image;image=img/lib/azure2/storage/Storage_Accounts.svg;
```

GCPを`image=img/lib/gcp2/...`で指定すると、画像が表示されません。
新しい図形を使うときは、書き出して壊れた画像の印になっていないことを確かめます。

参考情報
-------------------------

- 参照ファイル: https://raw.githubusercontent.com/jgraph/drawio/master/src/main/webapp/shapes/mxNetworks.jsです。
- 図形の一覧と既定のstyle: https://raw.githubusercontent.com/jgraph/drawio/dev/src/main/webapp/js/diagramly/sidebar/Sidebar-Network.jsです。
