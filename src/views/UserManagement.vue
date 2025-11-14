<template>
  <div class="user-management">
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="用户唯一码">
          <el-input
            v-model="searchForm.uniqueCode"
            placeholder="请输入用户唯一码"
            clearable
          />
        </el-form-item>
        <el-form-item label="用户昵称">
          <el-input
            v-model="searchForm.alias"
            placeholder="请输入用户昵称"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button type="success" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <el-table :data="tableData" border stripe style="width: 100%">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="uniqueCode" label="用户唯一码" min-width="200" />
        <el-table-column prop="alias" label="用户昵称" min-width="150" />
        <el-table-column prop="createTime" label="创建时间" min-width="180" />
        <el-table-column label="操作" width="280" align="center" fixed="right">
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              link
              @click="handlePermission(scope.row)"
            >
              <el-icon><Key /></el-icon>
              权限配置
            </el-button>
            <el-button
              type="primary"
              size="small"
              link
              @click="handleEdit(scope.row)"
            >
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button
              type="danger"
              size="small"
              link
              @click="handleDelete(scope.row)"
            >
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        class="pagination"
      />
    </el-card>

    <!-- 编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="用户唯一码" prop="uniqueCode">
          <el-input
            v-model="form.uniqueCode"
            placeholder="请输入用户唯一码"
          />
        </el-form-item>
        <el-form-item label="用户昵称" prop="alias">
          <el-input v-model="form.alias" placeholder="请输入用户昵称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 权限配置对话框 -->
    <el-dialog
      v-model="permissionDialogVisible"
      title="权限配置"
      width="900px"
    >
      <div style="margin-bottom: 15px;">
        <span style="font-weight: bold;">用户：</span>
        <span>{{ currentUser.uniqueCode }} ({{ currentUser.alias }})</span>
      </div>

      <el-form :inline="true" style="margin-bottom: 15px;">
        <el-form-item label="软件类型">
          <el-select v-model="licenceSearchForm.softId" placeholder="请选择" clearable style="width: 150px;">
            <el-option
              v-for="item in softwareOptions"
              :key="item.softId"
              :label="item.name"
              :value="item.softId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="模式类型">
          <el-select v-model="licenceSearchForm.mode" placeholder="请选择" clearable style="width: 150px;">
            <el-option
              v-for="item in modeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchLicence">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button type="success" @click="handleAddLicence">
            <el-icon><Plus /></el-icon>
            新增
          </el-button>
        </el-form-item>
      </el-form>

      <el-table :data="licenceList" border stripe>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="softId" label="软件类型" min-width="120">
          <template #default="{ row }">
            {{ getSoftwareName(row.softId) }}
          </template>
        </el-table-column>
        <el-table-column prop="mode" label="模式类型" min-width="120">
          <template #default="{ row }">
            {{ getModeLabel(row.mode) }}
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="180" />
        <el-table-column label="操作" width="150" align="center">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="handleEditLicence(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="danger" size="small" link @click="handleDeleteLicence(row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="licencePagination.currentPage"
        v-model:page-size="licencePagination.pageSize"
        :total="licencePagination.total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        @size-change="getLicenceList"
        @current-change="getLicenceList"
        style="margin-top: 20px;"
      />
    </el-dialog>

    <!-- 新增/编辑许可对话框 -->
    <el-dialog
      v-model="licenceDialogVisible"
      :title="isEditLicence ? '编辑许可' : '新增许可'"
      width="500px"
    >
      <el-form :model="licenceForm" label-width="100px">
        <el-form-item label="软件类型" required>
          <el-select v-model="licenceForm.softId" placeholder="请选择软件类型" style="width: 100%;">
            <el-option
              v-for="item in softwareOptions"
              :key="item.softId"
              :label="item.name"
              :value="item.softId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="模式类型" required>
          <el-select v-model="licenceForm.mode" placeholder="请选择模式类型" style="width: 100%;">
            <el-option
              v-for="item in modeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="licenceDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleLicenceSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Edit, Delete, Key, Plus } from '@element-plus/icons-vue'
import {
  getUserList,
  addUser,
  updateUser,
  deleteUser,
  getUserLicenceList,
  addUserLicence,
  updateUserLicence,
  deleteUserLicence
} from '@/api/user'

// 搜索表单
const searchForm = reactive({
  uniqueCode: '',
  alias: ''
})

// 表格数据
const tableData = ref([])

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 对话框
const dialogVisible = ref(false)
const dialogTitle = ref('编辑用户')
const isEdit = ref(false)
const formRef = ref(null)

// 表单数据
const form = reactive({
  userId: '',
  uniqueCode: '',
  alias: ''
})

// 表单验证规则
const rules = {
  uniqueCode: [{ required: true, message: '请输入用户唯一码', trigger: 'blur' }],
  alias: [{ required: true, message: '请输入用户昵称', trigger: 'blur' }]
}

// 权限配置对话框
const permissionDialogVisible = ref(false)
const currentUser = ref({})

// 许可列表
const licenceList = ref([])
const licencePagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 许可搜索条件
const licenceSearchForm = reactive({
  softId: '',
  mode: ''
})

// 软件类型选项
const softwareOptions = [
  { softId: 1, name: '注册机' },
  { softId: 2, name: '监控后台' }
]

// 模式类型选项
const modeOptions = [
  { value: 0, label: '不可用' },
  { value: 1, label: '开发者模式' },
  { value: 2, label: '客户模式' },
  { value: 3, label: '产线模式' },
  { value: 4, label: '市场刷写模式' }
]

// 许可表单
const licenceForm = reactive({
  licenceId: '',
  userId: '',
  softId: '',
  mode: ''
})

const licenceDialogVisible = ref(false)
const isEditLicence = ref(false)

// 获取列表数据
const getList = async () => {
  try {
    const params = {
      pageNo: pagination.currentPage,
      pageSize: pagination.pageSize,
      uniqueCode: searchForm.uniqueCode,
      alias: searchForm.alias
    }
    const res = await getUserList(params)
    tableData.value = res.result.records || []
    pagination.total = res.result.total || 0
  } catch (error) {
    console.error('获取用户列表失败:', error)
  }
}

// 搜索
const handleSearch = () => {
  pagination.currentPage = 1
  getList()
}

// 新增
const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '新增用户'
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑用户'
  form.userId = row.userId
  form.uniqueCode = row.uniqueCode
  form.alias = row.alias
  dialogVisible.value = true
}

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该用户吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteUser(row.userId)
      ElMessage.success('删除成功')
      getList()
    } catch (error) {
      console.error('删除失败:', error)
    }
  }).catch(() => {})
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (isEdit.value) {
          await updateUser(form)
          ElMessage.success('修改成功')
        } else {
          await addUser(form)
          ElMessage.success('添加成功')
        }
        dialogVisible.value = false
        getList()
      } catch (error) {
        console.error('提交失败:', error)
      }
    }
  })
}

// 关闭对话框
const handleDialogClose = () => {
  formRef.value?.resetFields()
  form.userId = ''
  form.uniqueCode = ''
  form.alias = ''
}

// 分页
const handleSizeChange = (val) => {
  pagination.pageSize = val
  getList()
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
  getList()
}

// ========== 权限配置相关 ==========

// 打开权限配置对话框
const handlePermission = (row) => {
  currentUser.value = row
  licenceSearchForm.softId = ''
  licenceSearchForm.mode = ''
  licencePagination.currentPage = 1
  permissionDialogVisible.value = true
  getLicenceList()
}

// 获取许可列表
const getLicenceList = async () => {
  try {
    const params = {
      userId: currentUser.value.userId,
      pageNo: licencePagination.currentPage,
      pageSize: licencePagination.pageSize
    }
    if (licenceSearchForm.softId) {
      params.softId = licenceSearchForm.softId
    }
    if (licenceSearchForm.mode !== '') {
      params.mode = licenceSearchForm.mode
    }
    const res = await getUserLicenceList(params)
    licenceList.value = res.result.records || []
    licencePagination.total = res.result.total || 0
  } catch (error) {
    console.error('获取许可列表失败:', error)
  }
}

// 搜索许可
const searchLicence = () => {
  licencePagination.currentPage = 1
  getLicenceList()
}

// 新增许可
const handleAddLicence = () => {
  isEditLicence.value = false
  licenceForm.licenceId = ''
  licenceForm.userId = currentUser.value.userId
  licenceForm.softId = ''
  licenceForm.mode = ''
  licenceDialogVisible.value = true
}

// 编辑许可
const handleEditLicence = (row) => {
  isEditLicence.value = true
  licenceForm.licenceId = row.licenceId
  licenceForm.userId = row.userId
  licenceForm.softId = row.softId
  licenceForm.mode = row.mode
  licenceDialogVisible.value = true
}

// 删除许可
const handleDeleteLicence = (row) => {
  ElMessageBox.confirm('确定要删除该许可吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteUserLicence(row.licenceId)
      ElMessage.success('删除成功')
      getLicenceList()
    } catch (error) {
      console.error('删除失败:', error)
    }
  }).catch(() => {})
}

// 提交许可表单
const handleLicenceSubmit = async () => {
  if (!licenceForm.softId || licenceForm.mode === '') {
    ElMessage.warning('请完整填写表单')
    return
  }

  try {
    if (isEditLicence.value) {
      await updateUserLicence(licenceForm)
      ElMessage.success('修改成功')
    } else {
      await addUserLicence({
        userId: licenceForm.userId,
        softId: licenceForm.softId,
        mode: licenceForm.mode
      })
      ElMessage.success('添加成功')
    }
    licenceDialogVisible.value = false
    getLicenceList()
  } catch (error) {
    console.error('提交失败:', error)
  }
}

// 获取软件名称
const getSoftwareName = (softId) => {
  const software = softwareOptions.find(s => s.softId === softId)
  return software?.name || '未知软件'
}

// 获取模式标签
const getModeLabel = (mode) => {
  const modeItem = modeOptions.find(m => m.value === mode)
  return modeItem?.label || '未知'
}

// 初始化
onMounted(() => {
  getList()
})
</script>

<style scoped lang="scss">
.user-management {
  .search-card {
    margin-bottom: 20px;
  }

  .table-card {
    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
</style>
