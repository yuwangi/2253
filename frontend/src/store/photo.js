import { defineStore } from 'pinia'

export const usePhotoStore = defineStore('photo', {
  state: () => {
    // 尝试从本地存储加载
    const savedPhotos = uni.getStorageSync('photos')
    return {
      photos: savedPhotos ? JSON.parse(savedPhotos) : [
        {
          id: 1,
          url: '/static/demo/photo1.jpg',
          title: '美丽风景',
          filter: 'original',
          uploadTime: '2024-01-15 10:30'
        },
        {
          id: 2,
          url: '/static/demo/photo2.jpg',
          title: '城市夜景',
          filter: 'original',
          uploadTime: '2024-01-16 14:20'
        },
        {
          id: 3,
          url: '/static/demo/photo1.jpg',
          title: '自然景观',
          filter: 'original',
          uploadTime: '2024-01-17 09:15'
        }
      ],
      currentPhoto: null
    }
  },
  
  getters: {
    photoCount: (state) => state.photos.length,
    getPhotoById: (state) => (id) => {
      return state.photos.find(photo => photo.id === id)
    }
  },
  
  actions: {
    addPhoto(photo) {
      const newPhoto = {
        id: Date.now(),
        filter: 'original',
        ...photo,
        uploadTime: new Date().toLocaleString('zh-CN')
      }
      this.photos.unshift(newPhoto)
      try {
        uni.setStorageSync('photos', JSON.stringify(this.photos))
      } catch (e) {
        console.warn('Local storage quota exceeded, unable to persist photos:', e)
      }
      return newPhoto
    },
    
    deletePhoto(id) {
      const index = this.photos.findIndex(photo => photo.id === id)
      if (index > -1) {
        this.photos.splice(index, 1)
        try {
          uni.setStorageSync('photos', JSON.stringify(this.photos))
        } catch (e) {
          console.warn('Local storage quota exceeded, unable to persist photos:', e)
        }
        return true
      }
      return false
    },
    
    updatePhoto(id, data) {
      const photo = this.photos.find(p => p.id === id)
      if (photo) {
        Object.assign(photo, data)
        try {
          uni.setStorageSync('photos', JSON.stringify(this.photos))
        } catch (e) {
          console.warn('Local storage quota exceeded, unable to persist photos:', e)
        }
        return true
      }
      return false
    },
    
    setCurrentPhoto(photo) {
      this.currentPhoto = photo
    }
  }
})
