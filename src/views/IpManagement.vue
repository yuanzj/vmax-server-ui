<template>
  <div class="ip-management">
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="软件类型">
          <el-select v-model="searchForm.softId" placeholder="请选择" clearable style="width: 150px;">
            <el-option
              v-for="item in softwareOptions"
              :key="item.softId"
              :label="item.name"
              :value="item.softId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="模式类型">
          <el-select v-model="searchForm.mode" placeholder="请选择" clearable style="width: 150px;">
            <el-option
              v-for="item in modeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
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
        <el-table-column prop="startIp" label="起始IP" min-width="150" />
        <el-table-column prop="endIp" label="结束IP" min-width="150" />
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
        <el-table-column prop="description" label="描述" min-width="150" show-overflow-tooltip />
        <el-table-column prop="createTime" label="创建时间" min-width="180" />
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="scope">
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

    <!-- 新增/编辑对话框 -->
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
        <el-form-item label="起始IP" prop="startIp">
          <el-input
            v-model="form.startIp"
            placeholder="请输入起始IP"
          />
        </el-form-item>
        <el-form-item label="结束IP" prop="endIp">
          <el-input
            v-model="form.endIp"
            placeholder="请输入结束IP"
          />
        </el-form-item>
        <el-form-item label="软件类型" prop="softId">
          <el-select v-model="form.softId" placeholder="请选择软件类型" style="width: 100%;">
            <el-option
              v-for="item in softwareOptions"
              :key="item.softId"
              :label="item.name"
              :value="item.softId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="模式类型" prop="mode">
          <el-select v-model="form.mode" placeholder="请选择模式类型" style="width: 100%;">
            <el-option
              v-for="item in modeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入描述(可选)"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Edit, Delete, Plus } from '@element-plus/icons-vue'
import {
  getIpLicenceList,
  addIpLicence,
  updateIpLicence,
  deleteIpLicence
} from '@/api/ip'

// 搜索表单
const searchForm = reactive({
  softId: '',
  mode: ''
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
const dialogTitle = ref('新增IP段许可')
const isEdit = ref(false)
const formRef = ref(null)

// 表单数据
const form = reactive({
  licenceId: '',
  startIp: '',
  endIp: '',
  softId: '',
  mode: '',
  description: ''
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

// 表单验证规则
const rules = {
  startIp: [
    { required: true, message: '请输入起始IP', trigger: 'blur' }
  ],
  endIp: [
    { required: true, message: '请输入结束IP', trigger: 'blur' }
  ],
  softId: [
    { required: true, message: '请选择软件类型', trigger: 'change' }
  ],
  mode: [
    { required: true, message: '请选择模式类型', trigger: 'change' }
  ]
}

// 获取列表数据
const getList = async () => {
  try {
    const params = {
      pageNo: pagination.currentPage,
      pageSize: pagination.pageSize
    }
    if (searchForm.softId) {
      params.softId = searchForm.softId
    }
    if (searchForm.mode !== '') {
      params.mode = searchForm.mode
    }
    const res = await getIpLicenceList(params)
    tableData.value = res.result.records || []
    pagination.total = res.result.total || 0
  } catch (error) {
    console.error('获取IP段列表失败:', error)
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
  dialogTitle.value = '新增IP段许可'
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑IP段许可'
  form.licenceId = row.licenceId
  form.startIp = row.startIp
  form.endIp = row.endIp
  form.softId = row.softId
  form.mode = row.mode
  form.description = row.description
  dialogVisible.value = true
}

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该IP段许可吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteIpLicence(row.licenceId)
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
          await updateIpLicence(form)
          ElMessage.success('修改成功')
        } else {
          await addIpLicence({
            startIp: form.startIp,
            endIp: form.endIp,
            softId: form.softId,
            mode: form.mode,
            description: form.description
          })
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
  form.licenceId = ''
  form.startIp = ''
  form.endIp = ''
  form.softId = ''
  form.mode = ''
  form.description = ''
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
.ip-management {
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
