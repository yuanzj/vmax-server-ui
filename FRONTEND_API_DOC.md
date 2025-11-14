# 前端管理页面接口文档

本文档针对管理后台 UI（用户管理、IP 段管理、用户权限配置弹窗）涉及的 REST 接口进行说明。所有接口均返回统一结构 `Result<T>`：

```json
{
  "success": true,
  "code": 200,
  "message": "保存成功!",
  "result": {},
  "timestamp": 1700000000000
}
```

分页接口的 `result` 字段为 MyBatis-Plus `Page<T>`，包含 `records`、`total`、`size`、`current` 等属性。

## 1. 用户管理（UserController）

| 功能 | 方法 | URL | 请求参数/体 | 说明 |
| --- | --- | --- | --- | --- |
| 分页查询用户 | `GET` | `/api/users` | Query：`pageNo`(默认1)、`pageSize`(默认10)、`uniqueCode`、`alias` | 按创建时间倒序返回用户分页列表。 |
| 新增用户 | `POST` | `/api/users` | JSON：`{ "uniqueCode": "xxx", "alias": "昵称" }` | 创建用户，后台写入创建/更新时间。 |
| 编辑用户 | `PUT` | `/api/users` | JSON：`{ "userId":1, "uniqueCode":"xxx", "alias":"昵称" }` | 更新用户信息，自动刷新 `updateTime`。 |
| 删除用户 | `DELETE` | `/api/users/{userId}` | Path：`userId` | 先删除该用户全部 licence，再删除用户本身。 |

### 用户数据结构

```json
{
  "userId": 1,
  "uniqueCode": "ABCDEF123456",
  "alias": "测试账号",
  "createBy": null,
  "createTime": "2025-08-22 15:10:34",
  "updateBy": null,
  "updateTime": "2025-08-22 15:10:34"
}
```

## 2. 用户许可管理（UserLicenceController）

该部分对应“权限配置”弹窗。

| 功能 | 方法 | URL | 请求参数/体 | 说明 |
| --- | --- | --- | --- | --- |
| 分页查询用户许可 | `GET` | `/api/user-licences` | Query：`pageNo`、`pageSize`、`UserId`、`softId`、`mode` | 支持按用户/软件/模式过滤。 |
| 新增许可 | `POST` | `/api/user-licences` | JSON：`{ "UserId":1, "softId":2, "mode":1 }` | 新增后记录创建/更新时间。 |
| 编辑许可 | `PUT` | `/api/user-licences` | JSON：`{ "licenceId":10, "UserId":1, "softId":2, "mode":4 }` | 根据 `licenceId` 更新，其余字段可选。 |
| 删除许可 | `DELETE` | `/api/user-licences/{licenceId}` | Path：`licenceId` | 删除指定许可。 |

### UserLicence 数据结构

```json
{
  "licenceId": 10,
  "UserId": 1,
  "softId": 2,
  "mode": 1,
  "createBy": null,
  "createTime": "2025-08-22 15:10:34",
  "updateBy": null,
  "updateTime": "2025-08-22 15:10:34"
}
```

`mode` 取值参照 `ModeEnum`：`0=FORBIDDEN`、`1=DEVELOPER`、`2=USER`、`3=PRODUCT`、`4=MARKET`。

## 3. IP 段许可管理（IpLicenceController）

| 功能 | 方法 | URL | 请求参数/体 | 说明 |
| --- | --- | --- | --- | --- |
| 分页查询 IP 许可 | `GET` | `/api/ip-licences` | Query：`pageNo`、`pageSize`、`startIp`、`endIp`、`softId`、`mode` | `QueryWrapper` 会根据请求体构造条件，并按创建时间倒序。 |
| 新增 IP 许可 | `POST` | `/api/ip-licences` | JSON：`{ "startIp":"1.1.1.1", "endIp":"1.1.1.255", "softId":1, "mode":2, "description":"办公网段" }` | 新增区段并记日志。 |
| 编辑 IP 许可 | `PUT` | `/api/ip-licences` | JSON：`{ "licenceId":5, ... }` | 根据 `licenceId` 更新，`updateTime` 自动刷新。 |
| 删除 IP 许可 | `DELETE` | `/api/ip-licences/{licenceId}` | Path：`licenceId` | 删除选定的 IP 区间配置。 |

### IpLicence 数据结构

```json
{
  "licenceId": 5,
  "startIp": "10.0.0.1",
  "endIp": "10.0.0.255",
  "softId": 1,
  "mode": 2,
  "description": "办公网段",
  "createBy": null,
  "createTime": "2025-08-22 15:10:34",
  "updateBy": null,
  "updateTime": "2025-08-22 15:10:34"
}
```

## 附录：接口来源
- `src/main/java/com/yinuo/vmaxserver/controller/UserController.java`
- `src/main/java/com/yinuo/vmaxserver/controller/UserLicenceController.java`
- `src/main/java/com/yinuo/vmaxserver/controller/IpLicenceController.java`
