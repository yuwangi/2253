<!-- #ifndef H5 -->
<script lang="wxs" module="animation">
  var state = null;

  function loop(instance, ownerInstance) {
    if (!state) state = instance.getState();
    if (state.autoRotate && !state.isDragging) {
      state.rotation = (state.rotation || 0) + (state.speed || 1) * 0.3;
      instance.setStyle({
        transform: 'rotateY(' + state.rotation + 'deg)'
      });
      
      var currentFloor = Math.floor(state.rotation);
      if (currentFloor !== state.lastReported && currentFloor % 10 === 0) {
        ownerInstance.callMethod('onRotationUpdate', { rotation: state.rotation });
        state.lastReported = currentFloor;
      }
      
      state.timer = instance.requestAnimationFrame(function() {
        loop(instance, ownerInstance);
      });
    } else {
      state.timer = null;
    }
  }

  module.exports = {
    updateConfig: function(newVal, oldVal, ownerInstance, instance) {
      if (!state) state = instance.getState();
      if (!newVal) return;
      
      // Handle Reset
      if (newVal.resetCount !== state.lastResetCount) {
        state.rotation = 0;
        state.lastResetCount = newVal.resetCount;
        instance.setStyle({ transform: 'rotateY(0deg)' });
      }
      
      state.autoRotate = !!newVal.autoRotate;
      state.speed = newVal.speed || 1;
      
      if (state.autoRotate && !state.isDragging && !state.timer) {
        loop(instance, ownerInstance);
      }
    },
    handleTouchStart: function(e, ownerInstance) {
      var instance = e.instance;
      if (!state) state = instance.getState();
      state.touchStartX = e.touches[0].clientX;
      state.isDragging = true;
    },
    handleTouchMove: function(e, ownerInstance) {
      var instance = e.instance;
      if (!state) state = instance.getState();
      if (!state.isDragging) return;
      
      var clientX = e.touches[0].clientX;
      var deltaX = clientX - state.touchStartX;
      state.rotation = (state.rotation || 0) + deltaX * 0.3;
      state.touchStartX = clientX;
      
      instance.setStyle({
        transform: 'rotateY(' + state.rotation + 'deg)'
      });
    },
    handleTouchEnd: function(e, ownerInstance) {
      var instance = e.instance;
      if (!state) state = instance.getState();
      state.isDragging = false;
      if (state.autoRotate && !state.timer) {
        loop(instance, ownerInstance);
      }
    },
    handleTouchCancel: function(e, ownerInstance) {
      var instance = e.instance;
      if (!state) state = instance.getState();
      state.isDragging = false;
      if (state.autoRotate && !state.timer) {
        loop(instance, ownerInstance);
      }
    }
  }
</script>
<!-- #endif -->

<template>
  <view class="index-page">
    <Toast :show="toast.show" :message="toast.message" :type="toast.type" @close="toast.show = false" />
    <Loading :show="loading" text="加载中..." />
    <PhotoPreview 
      :show="preview.show" 
      :photos="photoStore.photos" 
      :initial-id="preview.id" 
      @close="preview.show = false" 
    />

    <!-- 顶部导航栏 -->
    <NavBar 
      title="3D 照片墙" 
      background="transparent" 
      color="#ffffff" 
      :fixed="false" 
    />
    <view class="subtitle-row">
      <view class="dot"></view>
      <text class="subtitle">{{ photoStore.photoCount }} 张照片</text>
      <view class="dot"></view>
      <text class="subtitle">{{ autoRotate ? '自动旋转' : '已暂停' }} ({{ Math.floor(rotation) }}°)</text>
    </view>

    <!-- 3D照片墙区域 -->
    <view class="wall-section">
      <!-- #ifdef H5 -->
      <view 
        class="photo-wall-3d" 
        :style="wallStyle"
        @touchstart="handleTouchStart"
        @touchmove="handleTouchMove"
        @touchend="handleTouchEnd"
        @touchcancel="handleTouchCancel"
      >
        <view 
          v-for="(photo, index) in photoStore.photos" 
          :key="photo.id"
          class="photo-card-3d"
          :style="getPhotoStyle(index)"
          @tap="handlePhotoClick(photo)"
        >
          <image 
            :src="photo.url" 
            mode="aspectFill"
            class="photo-img-3d"
            :style="{ filter: getFilterCss(photo.filter) }"
          />
          <view class="photo-label">
            <text class="label-text">{{ photo.title }}</text>
          </view>
        </view>
      </view>
      <!-- #endif -->
      
      <!-- #ifndef H5 -->
      <view 
        class="photo-wall-3d" 
        :config="wxsConfig"
        :change:config="animation.updateConfig"
        @touchstart="animation.handleTouchStart"
        @touchmove="animation.handleTouchMove"
        @touchend="animation.handleTouchEnd"
        @touchcancel="animation.handleTouchCancel"
      >
        <view 
          v-for="(photo, index) in photoStore.photos" 
          :key="photo.id"
          class="photo-card-3d"
          :style="getPhotoStyle(index)"
          @tap="handlePhotoClick(photo)"
        >
          <image 
            :src="photo.url" 
            mode="aspectFill"
            class="photo-img-3d"
            :style="{ filter: getFilterCss(photo.filter) }"
          />
          <view class="photo-label">
            <text class="label-text">{{ photo.title }}</text>
          </view>
        </view>
      </view>
      <!-- #endif -->
      
      <!-- 空状态 -->
      <view v-if="photoStore.photoCount === 0" class="empty-wall">
        <text class="empty-title">暂无照片</text>
        <text class="empty-hint">请前往图库添加照片</text>
      </view>
    </view>

    <!-- 底部控制栏 -->
    <view class="control-section">
      <view class="control-bar">
        <button class="ctrl-btn" @tap="handleReset">
          <text class="btn-label">重置</text>
        </button>
        <button class="ctrl-btn primary" @tap="handleAutoRotate">
          <text class="btn-label">{{ autoRotate ? '暂停' : '播放' }}</text>
        </button>
        <button class="ctrl-btn" @tap="handleSpeedChange">
          <text class="btn-label">速度</text>
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { onShow, onHide, onReady } from '@dcloudio/uni-app'
import { usePhotoStore } from '@/store/photo'
import { getFilterCss } from '@/utils/filters'
import Toast from '@/components/Toast.vue'
import Loading from '@/components/Loading.vue'
import NavBar from '@/components/NavBar.vue'
import PhotoPreview from '@/components/PhotoPreview.vue'

const photoStore = usePhotoStore()


const toast = ref({
  show: false,
  message: '',
  type: 'success'
})
const loading = ref(false)
const autoRotate = ref(false)
const rotationSpeed = ref(1)
const rotation = ref(0)
const resetCount = ref(0)
const preview = ref({
  show: false,
  id: null
})

const wxsConfig = computed(() => ({
  autoRotate: autoRotate.value,
  speed: rotationSpeed.value,
  resetCount: resetCount.value
}))

const touchStartX = ref(0)
const isDragging = ref(false)

let rotationTimer = null
let lastTime = 0

// 动态计算墙体样式
const wallStyle = computed(() => {
  const base = {
    willChange: 'transform'
  }
  
  // #ifdef H5
  return {
    ...base,
    transform: `rotateY(${rotation.value}deg)`
  }
  // #endif
  
  return base
})

// 计算每张照片的3D位置
const getPhotoStyle = (index) => {
  const total = photoStore.photoCount
  if (total === 0) return {}
  const angle = (360 / total) * index
  const radius = 180 // 圆形半径
  
  return {
    transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
  }
}

const onRotationUpdate = (e) => {
  // #ifndef H5
  rotation.value = e.rotation
  // #endif
}

defineExpose({
  onRotationUpdate
})

onReady(() => {
  if (photoStore.photoCount > 0) {
    showToast('照片墙已就绪')
  }
  
  // 小程序环境：强制触发 WXS 监听器
  // #ifndef H5
  setTimeout(() => {
    autoRotate.value = true
  }, 200)
  // #endif
})

onMounted(() => {
  // #ifdef H5
  // 确保在 H5 环境挂载后延迟开启，保证 CSS transform 生效
  setTimeout(() => {
    autoRotate.value = true
    startAnimation()
  }, 300)
  // #endif
})

onShow(() => {
  // #ifdef H5
  startAnimation()
  // #endif
})

onHide(() => {
  // #ifdef H5
  stopAnimation()
  // #endif
})

onUnmounted(() => {
  // #ifdef H5
  stopAnimation()
  // #endif
})

const startAnimation = () => {
  if (rotationTimer || !autoRotate.value) return
  
  const animate = (currentTime) => {
    if (!lastTime) lastTime = currentTime
    const deltaTime = currentTime - lastTime
    lastTime = currentTime

    if (autoRotate.value && !isDragging.value) {
      // 使用更加灵敏的步进值 (0.3)
      rotation.value = (rotation.value + rotationSpeed.value * 0.3) % 360
    }
    
    // #ifdef H5
    rotationTimer = requestAnimationFrame(animate)
    // #endif
    // #ifndef H5
    rotationTimer = uni.requestAnimationFrame(animate)
    // #endif
  }
  
  // #ifdef H5
  rotationTimer = requestAnimationFrame(animate)
  // #endif
  // #ifndef H5
  rotationTimer = uni.requestAnimationFrame(animate)
  // #endif
}

const stopAnimation = () => {
  if (rotationTimer) {
    // #ifdef H5
    cancelAnimationFrame(rotationTimer)
    // #endif
    // #ifndef H5
    uni.cancelAnimationFrame(rotationTimer)
    // #endif
    rotationTimer = null
    lastTime = 0
  }
}

const handleTouchStart = (e) => {
  touchStartX.value = e.touches[0].clientX
  isDragging.value = true
}

const handleTouchMove = (e) => {
  if (!isDragging.value) return
  const deltaX = e.touches[0].clientX - touchStartX.value
  rotation.value += deltaX * 0.3
  touchStartX.value = e.touches[0].clientX
}

const handleTouchEnd = () => {
  isDragging.value = false
}

const handleTouchCancel = () => {
  isDragging.value = false
}

const handlePhotoClick = (photo) => {
  preview.value.id = photo.id
  preview.value.show = true
}

const handleReset = () => {
  rotation.value = 0
  autoRotate.value = true
  rotationSpeed.value = 1
  resetCount.value++
  // #ifdef H5
  stopAnimation()
  startAnimation()
  // #endif
  showToast('已重置')
}

const handleAutoRotate = () => {
  autoRotate.value = !autoRotate.value
  // #ifdef H5
  if (autoRotate.value) {
    startAnimation()
  } else {
    stopAnimation()
  }
  // #endif
  showToast(autoRotate.value ? '已开启' : '已暂停')
}

const handleSpeedChange = () => {
  const speeds = [0.5, 1, 2, 4]
  const speedNames = ['慢速', '正常', '快速', '极速']
  const currentIndex = speeds.indexOf(rotationSpeed.value)
  const nextIndex = (currentIndex + 1) % speeds.length
  rotationSpeed.value = speeds[nextIndex]
  showToast(`速度：${speedNames[nextIndex]}`)
}

const showToast = (message, type = 'success') => {
  toast.value = { show: true, message, type }
}
</script>

<style scoped>
.index-page {
  width: 100%;
  height: 100%;
  background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%);
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

/* 顶部标题区（已移除） */
.subtitle-row {
  position: absolute;
  top: 80px; /* NavBar下方位置 */
  left: 0;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  z-index: 10;
  pointer-events: none;
}

.dot {
  width: 4px;
  height: 4px;
  background: rgba(255, 255, 255, 0.4);
  border-radius: 50%;
}

.subtitle {
  font-size: 13px;
  font-weight: 400;
  color: rgba(255, 255, 255, 0.6);
  letter-spacing: 1px;
}

/* 3D照片墙区域 */
.wall-section {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  perspective: 800px;
  padding: 0 24px;
  min-height: 400px;
  overflow: visible;
}

.photo-wall-3d {
  width: 100%;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
  will-change: transform;
  overflow: visible;
}

.photo-card-3d {
  position: absolute;
  width: 140px;
  height: 140px;
  left: 50%;
  top: 50%;
  margin-left: -70px;
  margin-top: -70px;
  background: rgba(255, 255, 255, 0.05);
  border: 2px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.photo-card-3d:active {
  transform: scale(1.05);
}

.photo-img-3d {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.photo-label {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 12px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
}

.label-text {
  font-size: 12px;
  font-weight: 600;
  color: #ffffff;
  display: block;
  text-align: center;
}

/* 空状态 */
.empty-wall {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty-title {
  font-size: 20px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.8);
}

.empty-hint {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.5);
}

/* 底部控制栏 */
.control-section {
  padding: 12px 24px 8px;
  padding-bottom: calc(8px + env(safe-area-inset-bottom));
}

.control-bar {
  display: flex;
  gap: 12px;
  max-width: 600px;
  margin: 0 auto;
}

.ctrl-btn {
  flex: 1;
  height: 46px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.ctrl-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
  transition: left 0.5s;
}

.ctrl-btn:active::before {
  left: 100%;
}

.ctrl-btn:active {
  background: rgba(255, 255, 255, 0.12);
  transform: scale(0.98);
}

.ctrl-btn.primary {
  background: #ffffff;
  border-color: #ffffff;
}

.ctrl-btn.primary:active {
  background: #e0e0e0;
}

.btn-label {
  font-size: 15px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
  letter-spacing: 0.5px;
  position: relative;
  z-index: 1;
}

.ctrl-btn.primary .btn-label {
  color: #1a1a2e;
}
</style>
