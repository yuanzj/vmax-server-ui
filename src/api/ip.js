import request from '@/utils/request'

// 获取 IP 段许可列表
export function getIpLicenceList(params) {
  return request({
    url: '/ip-licences',
    method: 'get',
    params
  })
}

// 添加 IP 段许可
export function addIpLicence(data) {
  return request({
    url: '/ip-licences',
    method: 'post',
    data
  })
}

// 编辑 IP 段许可
export function updateIpLicence(data) {
  return request({
    url: '/ip-licences',
    method: 'put',
    data
  })
}

// 删除 IP 段许可
export function deleteIpLicence(licenceId) {
  return request({
    url: `/ip-licences/${licenceId}`,
    method: 'delete'
  })
}
