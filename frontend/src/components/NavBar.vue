<template>
  <view 
    class="custom-nav-bar" 
    :class="{ 'fixed': fixed }"
    :style="{ 
      paddingTop: statusBarHeight + 'px',
      height: (navBarHeight + statusBarHeight) + 'px',
      background: background,
      borderBottom: showBorder ? '1rpx solid ' + borderColor : 'none'
    }"
  >
    <view class="nav-content" :style="{ height: navBarHeight + 'px', paddingRight: capsulePadding + 'px' }">
      
      <!-- 左侧区域 -->
      <view class="left-section">
        <view v-if="showBack" class="back-btn" @tap="handleBack">
          <text class="back-icon" :style="{ color: color }">←</text>
        </view>
        <slot name="left"></slot>
      </view>

      <!-- 中间标题区域 (绝对居中) -->
      <view class="center-section">
        <text class="title-text" :style="{ color: color }">{{ title }}</text>
      </view>

      <!-- 右侧区域 (位置动态避开胶囊) -->
      <view class="right-section">
        <slot name="right"></slot>
      </view>

    </view>
  </view>

  <!-- 占位符 -->
  <view v-if="fixed" class="nav-placeholder" :style="{ height: (navBarHeight + statusBarHeight) + 'px' }"></view>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const props = defineProps({
  title: { type: String, default: '' },
  background: { type: String, default: '#ffffff' },
  color: { type: String, default: '#1a1a1a' },
  showBack: { type: Boolean, default: false },
  fixed: { type: Boolean, default: true },
  showBorder: { type: Boolean, default: false },
  borderColor: { type: String, default: 'rgba(0,0,0,0.05)' }
})

const sysInfo = uni.getSystemInfoSync()
const statusBarHeight = ref(sysInfo.statusBarHeight || 0)
const navBarHeight = ref(44)
const capsulePadding = ref(0) // 胶囊按钮预留宽度

onMounted(() => {
  // #ifdef MP-WEIXIN
  const menuButtonInfo = uni.getMenuButtonBoundingClientRect()
  
  // 保持核心对齐线
  navBarHeight.value = (menuButtonInfo.top - statusBarHeight.value) * 2 + menuButtonInfo.height
  
  // 避让胶囊按钮 = 屏幕宽度 - 胶囊左边缘 + 少量安全边距
  capsulePadding.value = sysInfo.windowWidth - menuButtonInfo.left + 5
  // #endif
})

const handleBack = () => {
  uni.navigateBack()
}
</script>

<style scoped>
.custom-nav-bar {
  width: 100%;
  z-index: 999;
  box-sizing: border-box;
}

.custom-nav-bar.fixed {
  position: fixed;
  top: 0;
  left: 0;
}

.nav-content {
  width: 100%;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px; 
  box-sizing: border-box;
}

.left-section,
.right-section {
  display: flex;
  align-items: center;
  min-width: 44px;
  height: 100%;
  z-index: 10;
}

.left-section {
  justify-content: flex-start;
}

.right-section {
  justify-content: flex-end;
}

.center-section {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50%; /* 保证标题在较长时有截断 */
  pointer-events: none; /* 标题不拦截点击，让下面的区域可操作 */
}

.title-text {
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  letter-spacing: 0.5px;
}

.back-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-icon {
  font-size: 20px;
}

.nav-placeholder {
  width: 100%;
  flex-shrink: 0;
}
</style>
