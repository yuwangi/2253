<template>
  <view v-if="show" class="photo-preview-overlay" @tap="handleClose" @touchmove.stop.prevent>
    <view class="preview-content" @tap.stop>
      <swiper 
        class="preview-swiper" 
        :current="currentIndex" 
        @change="onSwiperChange"
        :indicator-dots="photos.length > 1"
        indicator-active-color="#ffffff"
      >
        <swiper-item v-for="photo in photos" :key="photo.id" class="swiper-item">
          <view class="image-container">
            <image 
              :src="photo.url" 
              mode="aspectFit" 
              class="preview-image"
              :style="{ filter: getFilterCss(photo.filter) }"
            />
          </view>
        </swiper-item>
      </swiper>
      
      <!-- 顶部信息 -->
      <view class="preview-header">
        <view class="close-btn" @tap="handleClose">
          <text class="close-icon">✕</text>
        </view>
        <view></view>
      </view>

      <!-- 底部标题 -->
      <view class="preview-footer" v-if="currentPhoto">
        <text class="photo-title">{{ currentPhoto.title }}</text>
        <text class="photo-time">{{ currentPhoto.uploadTime }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { getFilterCss } from '@/utils/filters'

const props = defineProps({
  show: Boolean,
  photos: {
    type: Array,
    default: () => []
  },
  initialId: {
    type: [Number, String],
    default: null
  }
})

const emit = defineEmits(['close'])

const currentIndex = ref(0)

const currentPhoto = computed(() => props.photos[currentIndex.value])

watch(() => props.show, (newVal) => {
  if (newVal && props.initialId !== null) {
    const index = props.photos.findIndex(p => p.id === props.initialId)
    if (index !== -1) {
      currentIndex.value = index
    }
  }
})

const onSwiperChange = (e) => {
  currentIndex.value = e.detail.current
}

const handleClose = () => {
  emit('close')
}
</script>

<style scoped>
.photo-preview-overlay {
  position: fixed;
  inset: 0;
  background: #000000;
  z-index: 3000;
  display: flex;
  flex-direction: column;
}

.preview-content {
  flex: 1;
  position: relative;
  display: flex;
  flex-direction: column;
}

.preview-swiper {
  flex: 1;
  width: 100%;
}

.swiper-item {
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-container {
  width: 100%;
  height: 100%;
  padding: 20px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-image {
  width: 100%;
  height: 100%;
  transition: filter 0.3s ease;
}

.preview-header {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  padding: calc(50px + env(safe-area-inset-top)) 20px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 10;
}

.index-text {
  color: #ffffff;
  font-size: 16px;
  font-weight: 600;
  text-shadow: 0 1px 4px rgba(0,0,0,0.5);
}

.close-btn {
  width: 32px;
  height: 32px;
  background: rgba(255,255,255,0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(4px);
}

.close-icon {
  color: #ffffff;
  font-size: 14px;
}

.preview-footer {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 40px 20px calc(40px + env(safe-area-inset-bottom));
  background: linear-gradient(to top, rgba(0,0,0,0.8), transparent);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.photo-title {
  color: #ffffff;
  font-size: 18px;
  font-weight: 600;
}

.photo-time {
  color: rgba(255,255,255,0.6);
  font-size: 12px;
}
</style>
