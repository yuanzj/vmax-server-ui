import request from '@/utils/request'

// 获取用户列表
export function getUserList(params) {
  return request({
    url: '/users',
    method: 'get',
    params
  })
}

// 添加用户
export function addUser(data) {
  return request({
    url: '/users',
    method: 'post',
    data
  })
}

// 编辑用户
export function updateUser(data) {
  return request({
    url: '/users',
    method: 'put',
    data
  })
}

// 删除用户
export function deleteUser(userId) {
  return request({
    url: `/users/${userId}`,
    method: 'delete'
  })
}

// ========== 用户许可管理 ==========

// 获取用户许可列表
export function getUserLicenceList(params) {
  return request({
    url: '/user-licences',
    method: 'get',
    params
  })
}

// 新增用户许可
export function addUserLicence(data) {
  return request({
    url: '/user-licences',
    method: 'post',
    data
  })
}

// 编辑用户许可
export function updateUserLicence(data) {
  return request({
    url: '/user-licences',
    method: 'put',
    data
  })
}

// 删除用户许可
export function deleteUserLicence(licenceId) {
  return request({
    url: `/user-licences/${licenceId}`,
    method: 'delete'
  })
}
