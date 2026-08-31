<script setup lang="ts">
onLaunch(() => {
  if (uni.canIUse('getUpdateManager')) {
    const updateManager = uni.getUpdateManager()

    updateManager.onCheckForUpdate((res) => {
      console.info('检查更新结果:', res.hasUpdate)
    })

    updateManager.onUpdateReady(() => {
      uni.showModal({
        title: '更新提示',
        content: '新版本已准备好，是否立即重启应用？',
        success(res) {
          if (res.confirm) updateManager.applyUpdate()
        },
      })
    })

    updateManager.onUpdateFailed(() => {
      console.error('更新下载失败')
    })
  } else {
    console.warn('当前基础库不支持 getUpdateManager')
  }
})
</script>

<style lang="scss">
@import 'tailwindcss/base';
@import 'tailwindcss/components';
@import 'tailwindcss/utilities';
@import 'nutui-uniapp/styles/index';
@import './index';

/*  #ifdef  H5  */
svg {
  display: initial;
}

/*  #endif  */

@layer components {
  .raw-btn {
    // 注意 after: 后面不能加任何空格，有些格式化工具可能会在这里自动加一个空格
    @apply inline-flex items-center gap-2 rounded text-sm font-semibold transition-all after:border-none;
  }

  .btn {
    // 使用上面定义的 raw-btn
    @apply raw-btn bg-gradient-to-r from-[#9e58e9] to-blue-500 px-2 py-1 text-white;
  }
}
</style>
