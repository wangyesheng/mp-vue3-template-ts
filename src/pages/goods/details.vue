<template>
  <AppContainer>
    <div class="back i-mdi-chevron-left" :style="{ top: `${iconTop}px` }" @click="back" />
    <image class="banner" mode="aspectFill" :src="goodsDetails.image" />
    <div class="price">
      <div class="ml-3 mt-4">
        <span class="new">￥{{ goodsDetails.price }}</span>
        <span class="old">原价￥{{ goodsDetails.old_price }}</span>
      </div>
    </div>
    <div class="content">
      <div class="content-inner">
        <div class="section title">
          <p>{{ goodsDetails.title }}</p>
          <p>{{ goodsDetails.guide }}</p>
        </div>
        <div class="section intro">
          <p class="title">详情介绍</p>
          <div class="richtext" v-html="addHtmlClassName(goodsDetails.content)" />
          <div class="group-code">
            <span>欢迎加入群聊</span>
            <image
              mode="aspectFill"
              :src="goodsDetails.group_code"
              @longpress="longPressImage(goodsDetails.group_code)"
            />
            <span>保存本地·欢迎加入</span>
          </div>
        </div>
      </div>
    </div>
    <div class="footer">
      <div class="inner">
        <div class="flex items-center gap-x-[46rpx]">
          <button class="link contract flex flex-col items-center" open-type="contact">
            <image mode="aspectFill" src="@/static/images/contract.png" />
            <span>咨询</span>
          </button>
          <button class="link share flex flex-col items-center" open-type="share">
            <image mode="aspectFill" src="@/static/images/share.png" />
            <span>分享</span>
          </button>
        </div>
        <nut-button
          v-if="Boolean(appToken)"
          block
          size="large"
          type="primary"
          shape="square"
          @click="navTo(`/pages/goods/reserve?id=${goodsDetails.id}`)"
        >
          立即预约
        </nut-button>
        <nut-button
          v-else
          block
          size="large"
          type="primary"
          open-type="getUserInfo"
          shape="square"
          @click="login"
        >
          立即预约
        </nut-button>
      </div>
    </div>

    <BindMobile v-model:visible="bindMobileVisible" :get-phone-number="getPhoneNumber" />
  </AppContainer>
</template>

<script setup lang="ts">
import { getGoodsDetailsRes } from '@/api'
import { useLogin } from '@/hooks/useLogin'
import { useAppStore } from '@/stores/app'
import { addHtmlClassName, back, getMenuButtonInfo, longPressImage, navTo } from '@/utils/uni'

const iconTop = computed(() => {
  const data = getMenuButtonInfo()
  // data.top 胶囊距离顶部得距离
  // data.height / 2 胶囊自身高度的一半
  // 15 图标自身高度的一半
  return data.top + data.height / 2 - 15
})
const { appToken } = storeToRefs(useAppStore())
const { bindMobileVisible, login, getPhoneNumber } = useLogin(() => {
  navTo(`/pages/goods/reserve?id=${goodsDetails.value.id}`)
})
const goodsDetails = ref<IGoodsInfo>({} as IGoodsInfo)

onLoad(async ({ id = '16' }: { id?: string | undefined } = {}) => {
  try {
    uni.showLoading({
      title: '加载中...',
      mask: true,
    })
    const data = await getGoodsDetailsRes(id!)
    goodsDetails.value = data
  } finally {
    uni.hideLoading()
  }
})

onShareAppMessage(() => {
  return {
    title: goodsDetails.value.title,
    path: `/pages/goods/details?id=${goodsDetails.value.id}`,
  }
})
</script>

<style lang="scss" scoped>
.back {
  color: #fff;
  width: 60rpx;
  height: 60rpx;
  position: absolute;
  left: 20rpx;
}

.banner {
  width: 100%;
  height: 450rpx;
}

.price {
  position: absolute;
  top: 410rpx;
  left: 0;
  width: 100%;
  height: 154rpx;
  background: linear-gradient(180deg, #2064fa 0%, #0ebdbc 98.99%);
  border-radius: 31rpx 31rpx 0rpx 0rpx;
  border: 1rpx solid rgba(202, 218, 255, 0.7);

  .new {
    font-weight: 800;
    font-size: 62rpx;
    color: #ffffff;
    margin-right: 20rpx;
  }

  .old {
    font-weight: 400;
    font-size: 23rpx;
    color: #ffffff;
    text-decoration-line: line-through;
  }
}

.content {
  position: absolute;
  top: 540rpx;
  left: 0;
  background: #edf1f9;
  border-radius: 31rpx;

  .content-inner {
    padding: 30rpx 25rpx 250rpx 25rpx;
  }

  .section {
    background: #ffffff;
    border-radius: 23rpx;
    padding: 20rpx 25rpx;
  }

  .title {
    margin-bottom: 30rpx;

    & > view:first-child {
      font-weight: 800;
      font-size: 35rpx;
      color: #1d1d1d;
      margin-bottom: 25rpx;
    }

    & > view:last-child {
      font-weight: 400;
      font-size: 27rpx;
      color: #5f5f5f;
    }
  }

  .intro {
    .title {
      font-weight: bold;
      font-size: 31rpx;
      color: rgba(0, 0, 0, 0.7);
      margin-bottom: 36rpx;
    }

    .group-code {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-top: 60rpx;
      padding: 40rpx;

      & > label:first-child {
        font-weight: bold;
        font-size: 31rpx;
        color: rgba(0, 0, 0, 0.7);
        margin-bottom: 30rpx;
      }

      image {
        width: 325rpx;
        height: 329rpx;
        margin-bottom: 20rpx;
      }

      & > label:last-child {
        font-weight: bold;
        font-size: 23rpx;
        color: rgba(0, 0, 0, 0.4);
      }
    }
  }
}

.footer {
  width: 100%;
  position: fixed;
  left: 0;
  bottom: 0;
  background: #fff;
  box-shadow: 0rpx -2rpx 2rpx #f5f5f5;
  padding-bottom: calc(env(safe-area-inset-bottom) + 10rpx);
  padding-top: 30rpx;

  .inner {
    width: 100%;
    height: 100%;
    padding: 0 30rpx;
    box-sizing: border-box;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .link {
      background: none;
      border: none;
      padding: 0;
      margin: 0;
      line-height: normal;
      font-size: inherit;

      &::after {
        border: none;
      }

      &.contract {
        image {
          width: 48rpx;
          height: 38rpx;
          margin-bottom: 10rpx;
        }
      }

      &.share {
        image {
          width: 36rpx;
          height: 36rpx;
          margin-bottom: 10rpx;
        }
      }

      label {
        font-weight: bold;
        font-size: 23rpx;
        color: rgba(0, 0, 0, 0.7);
      }
    }

    :deep() {
      .nut-button {
        width: 70% !important;
      }
    }
  }
}
</style>
