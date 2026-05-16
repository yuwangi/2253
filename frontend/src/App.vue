<template>
  <view class="app">
    <slot />
  </view>
</template>

<script setup>
import { onLaunch, onShow } from '@dcloudio/uni-app'

onLaunch(() => {
  console.log('应用启动')
})

onShow(() => {
  console.log('应用显示')
})
</script>

<style>
@import './styles/global.css';

.app {
  width: 100%;
  min-height: 100vh;
}

.container {
  width: 100%;
  min-height: 100vh;
}

.content {
  width: 100%;
  min-height: 100vh;
}

.page-content {
  width: 100%;
  min-height: 100vh;
}
</style>
