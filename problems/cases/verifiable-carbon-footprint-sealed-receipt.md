# 工程难题库备料：碳足迹结果的可离线独立复核（主案例）及两个同类案例简述

> 定位：面向「工程难题库」的原创可复现案例稿件草稿，尚未提交。全文按技术中立口径撰写：技术发现按公开字节与可复算工件呈现，不构成标准化、采纳、认证或联合所有权主张，不引入个人署名或阵营归属。`rttp://` 与 `iqa://` 为 *IANA Provisional CRI 27/28*；`draft-li-rttp-iqa-addressing-04` 属 IETF ISE 的 *Independent Submission, in review* 文档轨，两者不并写为同一状态。

---

## 一、主案例：碳足迹双版本演示与方法声明的可验证封存

### 1. 场景

一套在中国实际演示运营的个人碳足迹计算器，提供两个入口：无需注册的游客版 `https://tanzuji.com/Demo/`，以及带账户的完整版 `https://demo.tanzuji.com/`。两者均按公开排放因子给出一次核算结果，并附一份可导出、可离线复核的 `sealed record`；另有独立公开页面 `https://tanzuji.org/seal/verify` 对方法声明本身做同样的离线验真。

要解决的工程难题不是「核算方法是否正确」，而是**核算结果在交付链条上的真实性与授权有效性**：一份导出的结果能否在不访问签发方数据库、不回源、不查链的前提下，由第三方独立确认「这份结果真实发生、未被篡改、由有权主体在有效期内签发」。算法与因子库保持不变，验证层叠在核算结果之上，属于证明层而非核算层，也不声称解决跨标准数值可比性或消灭源头数据录入造假。

### 2. 证据生成、保存、导出与独立验证

1. **主体标识派生**：场景公共凭据采用结构 v:3，根签名权威签发 `intent_template` 与 `seq_alloc`；意图 `rttp://guest.tanzuji.iqa` 或 `rttp://registered.tanzuji.iqa` 按 draft-04 §4.4 的 `ROUTE_SHARD` 单向哈希派生为定长路由值，并与 §7 的 `iqa://` 主体配对。
2. **封存记录**：一次核算写为定长语义的 `meter-sealed-record`，包含 `intent_uri`、`client_tier`、`route_shard`、`canonical_digest`（64 位十六进制）、`cred_serial`、`root_epoch`、`seal_seq`、`scoped_fp`、`subject` 与 `sig`；`canonical_digest` 覆盖签名字节，记录附带作用域凭据与根公钥一同导出。
3. **导出与离线验证**：公开离线验签器为 Python 标准库 + 内置纯 Python Ed25519，零网络调用。以 v:3 公开工件包中的 `sample-receipt.json` 为例，五步链路为：根公钥验 Organ Authorization credential → `intent_uri` 命中根签名的 `intent_template` → `client_tier` 绑定 → 重算 `route_shard` 与 §7 `iqa://` 主体配对 → 校 `canonical_digest` 与 scoped key 签名、`seal_seq` 落在 `[1, 10000]`、序列号与 `root_epoch` 绑定、`subject` 落在声明 scope 内。
4. **公开入口**：游客版 `https://tanzuji.com/Demo/`；完整版 `https://demo.tanzuji.com/`；离线验签页 `https://demo.tanzuji.com/meter/verify.php`（按 `id` 取回执时页面向签发域读取一次公开回执；验算器本身零网络、不回调，验算在访问者本地完成）；方法声明验签页 `https://tanzuji.org/seal/verify`。

### 3. 适用条件、信任假设与能力边界

| 维度 | 本方案 | 适用条件 / 边界 |
| --- | --- | --- |
| 信任来源 | 一个可查的根公钥与组织授权凭据，信任来自签发者可追踪、字节可复算 | 验证方须先取得并核对根公钥与凭据，不依赖中心数据库在线可用 |
| 验证方式 | 完全离线；拿到回执字节与公开材料即可复算，失败为明确拒绝 | 不回调签发方、不查询链上状态；丢失公开凭据或根公钥则无法验证 |
| 证明对象 | 结果字节自身、授权 scope、有效期与序列绑定 | 不判断排放因子、系统边界或核算方法是否正确；不替代 GB/T 24067、ISO 14067 或任何因子数据库 |
| 源头真实性 | 保证签发之后未被改动以及签发者当时有权 | 不消灭签发前的输入造假；与全过程留痕机制属不同层，可互补而非互相替代 |
| 字段纪律 | 必填字段缺失、类型错误、越出 scope / seq_alloc 一律拒绝（fail-closed） | 不得以缺省假设补齐缺失字段，验签失败给出明确拒绝（`FAIL` / `RESULT: NOT VERIFIED`）；draft-04 §8.1 定义、§11.3 请求注册的五值拒绝词汇属于规范层裁决答复，本离线验签器不输出该词表 |

### 4. 历史授权、治理决策与执行结果的关联

同一根签名权威下，公共凭据 `tanzuji-2026-12-24-v3-01` 派生两个不同入口意图：`rttp://guest.tanzuji.iqa` 与 `rttp://registered.tanzuji.iqa`。方法声明侧 `tanzuji.org` 使用独立凭据 `tanzuji-org-2026-12-24-v3-01`，意图模板 `rttp://*.tanzuji-org.iqa`，由 `sha256(standard_ref|method_version)[:8]` 形成路由段；与碳计量凭据互不混用组织角色。

对一份具体的游客版回执，可由公开字节复算的关联链如下：

- `intent_uri = rttp://guest.tanzuji.iqa`，`client_tier = guest`；
- `route_shard = f7d23dbcff6f511b8eb55c418557fef3`，与 `address = iqa://f7d23dbcff6f511b8eb55c418557fef3.forge.iqa` 的 16 字节路由段一致；
- `cred_serial = tanzuji-2026-12-24-v3-01`、`root_epoch = 2026-12`、`seal_seq = 2`（落在 `[1, 10000]`）、`scoped_fp = e564d9c24b9f92a3`、`subject = tanzuji/carbon-20261224051923-b21297d3`；
- `canonical_digest = 6aca3e5378f96ec6eaa8fbab9ed22d31d97df03859483b8432a84704027de8a2`；
- `calculated_at = 2026-12-24T05:19:23+08:00`，`carbon_kg = 3.12`（交通 15 公里汽油车）。

验证方只凭上述公开字节即可确认「哪一凭据、哪一入口层级、哪一序号与纪元」对应这份结果；授权范围由凭据体承载并随回执一起交付，不依赖历史在线日志查询。凭据结构 v:1 / v:2 的旧工件原样保留在公开归档中，与 v:3 并列可复算，便于对照结构演进而不改写历史。

### 5. 标准化进展与当前实现范围

`draft-li-rttp-iqa-addressing-04` 为 IETF ISE 的 *Independent Submission, in review*（Informational）；`rttp`/`iqa` 为 *IANA Provisional CRI 27/28*。以上公开工件是规范语义的实现样例与可复现资料，不是标准化、采纳、认证或联合所有权的主张。参考实现之一为开源包 `iqa-mcp 1.0.4`（Apache-2.0，底层 `iqa-org 1.4.0` / `rttp 1.4.0`），但本案例的离线复核不依赖该包或任何在线服务，只需 Python 3 标准库即可运行。

### 6. 可复现实验（本地离线，非性能声明）

环境：Windows 11 Home China、Python 3.14.2，无网络依赖。取回公开工件包并校验 sha256：

```text
sha256: a5628753783e6e3ae28dcf4d57ddc80be636b57adbac5caf53170c424129694c
size:   10415 bytes
source: https://iqa.org/downloads/files/scenario-tanzuji-credential-v3-20261224.tar.gz
```

解压后运行内置离线验签器，两组实测输出（未截断原文见随附 `EVIDENCE.txt`）：

```text
$ python verify/verify_meter_offline.py --demo
PASS  IQA Organ Stamp (delegated): root key signature on Organ Authorization credential
PASS  credential root_fp matches root public key
PASS  legacy receipt accepted without seal_seq
PASS  credential binds the scoped key used here
PASS  scoped key signature on sealed record
PASS  scoped_fp in record matches credential
PASS  credential serial bound in record
PASS  root epoch bound in record
PASS  subject within declared scope meter/*
PASS  iqa address re-derived from sealed bytes
RESULT: VERIFIED

$ python verify/verify_meter_offline.py sample-receipt.json
PASS  IQA Organ Stamp (delegated): root key signature on v:3 credential
PASS  intent_uri matches root-signed intent_template
PASS  client_tier bound in intent_uri
PASS  route_shard re-derived from intent authority (§4.4)
PASS  §7 pairing: iqa subject is the same 16-octet ROUTE_SHARD
PASS  canonical_digest (64 hex) matches signed bytes
PASS  scoped key signature on sealed record
PASS  seal_seq within root-signed seq_alloc [1, 10000]
PASS  scoped_fp in record matches credential
PASS  credential serial and root epoch bound in record
PASS  subject within declared scope tanzuji/*
RESULT: VERIFIED
```

上述命令仅验证公开包离线自检、授权凭据绑定与篡改/越权拒绝行为；不含吞吐或时延指标。

---

## 二、另外两个案例简述（同一公开工件范式）

### 2.1 GTIOT 机器人身份声明

公开入口 `https://robot.gtiot.com/` 与独立离线验签页 `https://robot.gtiot.com/verify`，公开工件包 `https://iqa.org/downloads/files/scenario-gtiot-credential-v3-20261224.tar.gz`（sha256 `17ddd4809999a94249bcf6a66e2b8cda7f9730050832f245cb865383946961d3`，10059 bytes）。与碳计量的定长枚举意图不同，本例采用明文名称意图 `rttp://<identity_code>.gtiot.iqa`（不设固定长度），再按 §4.4 派生路由段并与 `iqa://` 主体配对；适合作为「机器/代理身份声明如何在不依赖在线注册表的条件下被离线复核」的对照样本。

### 2.2 ZCMK 横向清算事件证据层

公开入口 `https://zcmk.com/seal/` 与独立离线验签页 `https://zcmk.com/seal/verify`，公开工件包 `https://iqa.org/downloads/files/scenario-zcmk-credential-v3-20261226b.tar.gz`（sha256 `517a144794e9064177c934551449472e62d36c4a38f77139b06f21310180bf44`，10188 bytes）。本例将买卖双方的横向清算事件绑定进签名域，采用双锚点意图 `rttp://<sha256(h_a|h_b)>.buyer.zcmk.iqa` / `.supplier.zcmk.iqa` / `.zcmk.iqa`，演示「历史授权 → 治理决策 → 执行结果」在企业事务侧的关联与离线复核；与面向个人消费场景的碳计量案例形成领域互补。

---

## 三、公开工件索引

| 工件 | 公开 URL | sha256 | size (bytes) |
| --- | --- | --- | --- |
| 碳计量 v:3 公开工件包 | https://iqa.org/downloads/files/scenario-tanzuji-credential-v3-20261224.tar.gz | `a5628753783e6e3ae28dcf4d57ddc80be636b57adbac5caf53170c424129694c` | 10415 |
| tanzuji.org 方法声明 v:3 工件包 | https://iqa.org/downloads/files/scenario-tanzuji-org-credential-v3-20261224.tar.gz | `1c9734afb6000df5ef7b666a358ebd6dc2af1ce0d28b0f1bd5793e5684561328` | 5259 |
| 碳计量 v:1/v:2 历史工件包 | https://iqa.org/downloads/files/scenario-tanzuji-credential-v1-v2-20261224.tar.gz | `6867bb2139f4fa1a333b76d8f55d64d5573f9421fcc8958a3c2637f646f1698d` | 9891 |
| GTIOT v:3 工件包 | https://iqa.org/downloads/files/scenario-gtiot-credential-v3-20261224.tar.gz | `17ddd4809999a94249bcf6a66e2b8cda7f9730050832f245cb865383946961d3` | 10059 |
| ZCMK v:3b 工件包 | https://iqa.org/downloads/files/scenario-zcmk-credential-v3-20261226b.tar.gz | `517a144794e9064177c934551449472e62d36c4a38f77139b06f21310180bf44` | 10188 |

公开页面与归档入口：`https://iqa.org/carbon-trust/`、`https://iqa.org/landings/`、`https://iqa.org/downloads/`、`https://iqa.org/attestations/release-attestations.json`。所有链接均为公开可访问资源，不含内部系统、客户数据或私有密钥。
