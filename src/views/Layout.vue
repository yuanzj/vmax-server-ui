<template>
  <el-container class="layout-container">
    <el-aside :width="isCollapse ? '64px' : '200px'" class="sidebar">
      <div class="logo">
        <img src="@/assets/logo.png" alt="Logo" class="logo-img" />
        <span v-show="!isCollapse">内网注册管理系统</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        router
        class="sidebar-menu"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
      >
        <el-menu-item index="/ip-management">
          <el-icon><Monitor /></el-icon>
          <template #title>IP段管理</template>
        </el-menu-item>
        <el-menu-item index="/user-management">
          <el-icon><User /></el-icon>
          <template #title>用户管理</template>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="header">
        <div class="header-left">
          <el-icon class="hamburger" @click="toggleCollapse">
            <Fold v-if="!isCollapse" />
            <Expand v-else />
          </el-icon>
          <span class="header-title">{{ currentTitle }}</span>
        </div>
        <div class="header-right">
          <span class="username">管理员</span>
        </div>
      </el-header>

      <!-- 标签栏 -->
      <div class="tags-view-container">
        <div class="tags-view-wrapper">
          <el-tag
            v-for="tag in visitedViews"
            :key="tag.path"
            :type="isActive(tag) ? '' : 'info'"
            :effect="isActive(tag) ? 'dark' : 'plain'"
            :closable="visitedViews.length > 1"
            @click="handleTagClick(tag)"
            @close="handleTagClose(tag)"
            class="tags-view-item"
          >
            {{ tag.title }}
          </el-tag>
        </div>
      </div>

      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { User, Monitor, Fold, Expand } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const isCollapse = ref(false)
const visitedViews = ref([])

const activeMenu = computed(() => route.path)
const currentTitle = computed(() => route.meta.title || '')

const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value
}

// 判断标签是否激活
const isActive = (tag) => {
  return tag.path === route.path
}

// 添加访问的标签
const addVisitedView = (view) => {
  if (visitedViews.value.some(v => v.path === view.path)) return

  visitedViews.value.push({
    path: view.path,
    title: view.meta?.title || '未命名',
    name: view.name
  })
}

// 点击标签
const handleTagClick = (tag) => {
  router.push(tag.path)
}

// 关闭标签
const handleTagClose = (tag) => {
  const index = visitedViews.value.findIndex(v => v.path === tag.path)
  visitedViews.value.splice(index, 1)

  // 如果关闭的是当前标签，则跳转到最后一个标签
  if (isActive(tag) && visitedViews.value.length > 0) {
    const lastTag = visitedViews.value[visitedViews.value.length - 1]
    router.push(lastTag.path)
  }
}

// 监听路由变化
watch(
  () => route.path,
  () => {
    if (route.meta?.title) {
      addVisitedView(route)
    }
  },
  { immediate: true }
)
</script>

<style scoped lang="scss">
.layout-container {
  height: 100vh;

  .sidebar {
    background-color: #304156;
    color: #fff;
    transition: width 0.3s;

    .logo {
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      font-weight: bold;
      color: #fff;
      background-color: #2b3a4b;
      padding: 0 10px;

      .logo-img {
        width: 32px;
        height: 32px;
        margin-right: 10px;
        object-fit: contain;
      }

      span {
        white-space: nowrap;
      }
    }

    .sidebar-menu {
      border-right: none;
    }
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background-color: #fff;
    border-bottom: 1px solid #e6e6e6;
    padding: 0 20px;

    .header-left {
      display: flex;
      align-items: center;
      gap: 15px;

      .hamburger {
        font-size: 20px;
        cursor: pointer;
        color: #606266;
        transition: color 0.3s;

        &:hover {
          color: #409EFF;
        }
      }

      .header-title {
        font-size: 18px;
        font-weight: 500;
        color: #333;
      }
    }

    .header-right {
      .username {
        color: #606266;
      }
    }
  }

  .tags-view-container {
    height: 40px;
    background-color: #fff;
    border-bottom: 1px solid #e6e6e6;
    box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.08);

    .tags-view-wrapper {
      display: flex;
      align-items: center;
      height: 100%;
      padding: 0 15px;
      gap: 8px;
      overflow-x: auto;
      overflow-y: hidden;

      &::-webkit-scrollbar {
        height: 0;
      }

      .tags-view-item {
        cursor: pointer;
        height: 28px;
        line-height: 28px;
        padding: 0 12px;
        font-size: 13px;
        border-radius: 4px;
        user-select: none;
        transition: all 0.3s;

        &:hover {
          opacity: 0.85;
        }
      }
    }
  }

  .main-content {
    background-color: #f0f2f5;
    padding: 20px;
  }
}
</style>
