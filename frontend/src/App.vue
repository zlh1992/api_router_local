<template>
  <div class="app">
    <el-container class="full-height">
      <el-header>
        <div class="header-content">
          <div class="logo">
            <h1>LLM API Router</h1>
          </div>
          <el-menu
            :default-active="activeMenu"
            mode="horizontal"
            :ellipsis="false"
            router
          >
            <el-menu-item index="/">仪表盘</el-menu-item>
            <el-menu-item index="/providers">Providers</el-menu-item>
            <el-menu-item index="/api-keys">API Keys</el-menu-item>
            <el-menu-item index="/stats">统计</el-menu-item>
          </el-menu>
        </div>
      </el-header>

      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const activeMenu = computed(() => route.path);
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  width: 100%;
  height: 100%;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background-color: #f5f7fa;
}

.full-height {
  height: 100%;
}

.el-header {
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  padding: 0 24px;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
}

.logo h1 {
  font-size: 20px;
  font-weight: 600;
  color: #409eff;
  margin: 0;
}

.el-menu--horizontal {
  border-bottom: none;
}

.el-main {
  padding: 0;
  overflow-y: auto;
}

.main-content {
  min-height: 100%;
}
</style>

<style scoped>
.app {
  height: 100%;
}
</style>
