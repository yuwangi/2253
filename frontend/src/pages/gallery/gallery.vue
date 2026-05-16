<template>
  <view class="gallery-page">
    <Toast :show="toast.show" :message="toast.message" :type="toast.type" @close="toast.show = false" />
    <Confirm
      :show="confirm.show"
      :type="confirm.type"
      :title="confirm.title"
      :message="confirm.message"
      @confirm="handleConfirmDelete"
      @close="confirm.show = false"
    />
    <Loading :show="loading" text="处理中..." />
    <PhotoPreview 
      :show="preview.show" 
      :photos="photoStore.photos" 
      :initial-id="preview.id" 
      @close="preview.show = false" 
    />

    <!-- 顶部栏 -->
    <NavBar title="图库" :show-border="true">
      <template #left>
        <view class="count-badge">
          <text class="count-num">{{ photoStore.photoCount }}</text>
        </view>
      </template>
    </NavBar>

    <!-- 悬浮上传按钮 (FAB) -->
    <view class="fab-upload" @tap="handleUpload">
      <text class="fab-icon">＋</text>
    </view>

    <!-- 照片网格 -->
    <scroll-view scroll-y class="photo-scroll">
      <view class="photo-grid">
        <view 
          v-for="photo in photoStore.photos" 
          :key="photo.id"
          class="photo-card"
        >
          <view class="photo-preview" @tap="handlePhotoClick(photo)">
            <image 
              :src="photo.url" 
              mode="aspectFill"
              class="photo-img"
              :style="{ filter: getFilterCss(photo.filter) }"
            />
          </view>
          <view class="photo-info">
            <view class="info-text" @tap="handleEditTitle(photo)">
              <view class="title-row">
                <text class="photo-title">{{ photo.title }}</text>
                <text class="edit-icon">✏️</text>
              </view>
              <text class="photo-time">{{ photo.uploadTime }}</text>
            </view>
            <view class="photo-btns">
              <button class="icon-btn" @tap="handleEdit(photo)">
                <text class="btn-icon">🎨</text>
              </button>
              <button class="icon-btn delete" @tap="handleDelete(photo)">
                <text class="btn-icon">🗑️</text>
              </button>
            </view>
          </view>
        </view>
        
        <!-- 空状态 -->
        <view v-if="photoStore.photoCount === 0" class="empty-view">
          <text class="empty-title">暂无照片</text>
          <text class="empty-hint">点击上传按钮添加照片</text>
        </view>
        
        <!-- tabbar 占位 -->
        <view class="tabbar-placeholder"></view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onPullDownRefresh } from '@dcloudio/uni-app'
import { usePhotoStore } from '@/store/photo'
import { getFilterCss } from '@/utils/filters'
import Toast from '@/components/Toast.vue'
import Confirm from '@/components/Confirm.vue'
import Loading from '@/components/Loading.vue'
import NavBar from '@/components/NavBar.vue'
import PhotoPreview from '@/components/PhotoPreview.vue'

const photoStore = usePhotoStore()

onPullDownRefresh(async () => {
  try {
    // 模拟从后端/本地存储重新加载数据
    // 如果是真实接口，这里应调用 restApi.getPhotos()
    showToast('刷新中...', 'loading')
    await new Promise(resolve => setTimeout(resolve, 1500))
    uni.stopPullDownRefresh()
    showToast('已更新')
  } catch (e) {
    uni.stopPullDownRefresh()
    showToast('刷新失败', 'error')
  }
})

const toast = ref({
  show: false,
  message: '',
  type: 'success'
})

const confirm = ref({
  show: false,
  type: 'danger',
  title: '确认删除',
  message: '删除后无法恢复，确定要删除吗？'
})

const loading = ref(false)
const deletePhotoId = ref(null)
const preview = ref({
  show: false,
  id: null
})

const handleUpload = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      loading.value = true
      setTimeout(() => {
        const tempFilePath = res.tempFilePaths[0]
        photoStore.addPhoto({
          url: tempFilePath,
          title: `照片 ${photoStore.photoCount + 1}`
        })
        loading.value = false
        showToast('上传成功')
      }, 1000)
    },
    fail: () => {
      showToast('上传失败', 'error')
    }
  })
}

const handlePhotoClick = (photo) => {
  preview.value.id = photo.id
  preview.value.show = true
}

const handleEdit = (photo) => {
  photoStore.setCurrentPhoto(photo)
  uni.navigateTo({
    url: `/pages/edit/edit?id=${photo.id}`
  })
}

const handleDelete = (photo) => {
  deletePhotoId.value = photo.id
  confirm.value.show = true
}

const handleConfirmDelete = () => {
  loading.value = true
  setTimeout(() => {
    photoStore.deletePhoto(deletePhotoId.value)
    loading.value = false
    confirm.value.show = false
    showToast('删除成功')
  }, 500)
}

const handleEditTitle = (photo) => {
  uni.showModal({
    title: '修改照片名称',
    editable: true,
    placeholderText: '请输入照片名称',
    content: photo.title,
    confirmText: '确认',
    cancelText: '取消',
    success: (res) => {
      if (res.confirm && res.content && res.content.trim()) {
        photoStore.updatePhoto(photo.id, { title: res.content.trim() })
        showToast('名称已更新')
      }
    }
  })
}

const showToast = (message, type = 'success') => {
  toast.value = { show: true, message, type }
}
</script>

<style scoped>
.gallery-page {
  width: 100%;
  height: 100vh;
  background: #fafafa;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.photo-scroll {
  flex: 1;
  height: 0;
}

/* 顶部栏关联样式 */
.count-badge {
  background: #f8f8f8;
  padding: 2px 10px;
  border-radius: 12px;
  margin-left: 4px;
  border: 1px solid #eee;
}

.count-num {
  font-size: 12px;
  font-weight: 700;
  color: #333;
}

/* 悬浮上传按钮样式 */
.fab-upload {
  position: fixed;
  right: 24px;
  bottom: calc(60px + env(safe-area-inset-bottom));
  width: 50px; /* 稍小一点 */
  height: 50px;
  background: #1a1a1a;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 16px rgba(0,0,0,0.25);
  z-index: 100;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.fab-upload:active {
  transform: scale(0.9) rotate(90deg);
  background: #000;
}

.fab-icon {
  font-size: 28px;
  color: #ffffff;
  font-weight: 300;
  line-height: 1;
  margin-bottom: 4px;
}

.upload-btn:active {
  background: #000000;
  transform: scale(0.98);
}

.upload-text {
  font-size: 14px;
  font-weight: 500;
  color: #ffffff;
  letter-spacing: 0.5px;
}

.photo-grid {
  padding: 20px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  max-width: 1200px;
  margin: 0 auto;
}

/* tabbar 占位，防止最后一行内容被遮挡 */
.tabbar-placeholder {
  height: calc(50px + env(safe-area-inset-bottom));
  grid-column: 1 / -1;
}

.photo-card {
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.2s ease;
}

.photo-card:active {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.photo-preview {
  aspect-ratio: 1;
  overflow: hidden;
  background: #f5f5f5;
}

.photo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.photo-preview:active .photo-img {
  transform: scale(1.05);
}

.photo-info {
  padding: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-top: 1px solid #f0f0f0;
}

.info-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  cursor: pointer;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 4px;
}

.photo-title {
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.edit-icon {
  font-size: 11px;
  opacity: 0.5;
  flex-shrink: 0;
}

.photo-time {
  font-size: 11px;
  color: #999999;
}

.photo-btns {
  display: flex;
  gap: 8px;
}

.icon-btn {
  width: 36px;
  height: 36px;
  padding: 0;
  background: #f5f5f5;
  border: none;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.icon-btn:active {
  background: #e5e5e5;
  transform: scale(0.95);
}

.icon-btn.delete:active {
  background: #fee;
}

.btn-icon {
  font-size: 18px;
}

/* 空状态 */
.empty-view {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 100px 20px;
  gap: 12px;
}

.empty-title {
  font-size: 18px;
  font-weight: 600;
  color: #666666;
}

.empty-hint {
  font-size: 14px;
  color: #999999;
  text-align: center;
}
</style>
