<template>
  <AppContainer>
    <div
      class="mb-[80rpx]"
      :style="{ marginTop: `${menuButtonInfo.top + menuButtonInfo.height + 10}px` }"
    >
      <div v-if="appToken" class="userinfo">
        <image mode="aspectFill" :src="appUser?.avatar" />
        <span class="mobile">{{ appUser?.mobile }}</span>
      </div>
      <div v-else class="userinfo" open-type="getUserInfo" @click="login">
        <image mode="aspectFill" src="../../static/images/avatar.png" alt="" />
        <span class="mobile">请登录</span>
      </div>
    </div>

    <div class="section">
      <div
        class="mb-[46rpx] flex items-center justify-between"
        hover-class="press"
        @click="navTo('/pages/order/index', true)"
      >
        <div class="left flex items-center gap-x-[25rpx]">
          <image mode="aspectFill" src="@/static/images/menu.png" />
          <span>全部订单</span>
        </div>
        <div class="i-mdi-chevron-right h-4 w-4 text-[#A9AAAE]"></div>
      </div>
      <div
        class="flex items-center justify-between"
        hover-class="press"
        @click="handleShowContractPopup"
      >
        <div class="left flex items-center gap-x-[25rpx]">
          <image mode="aspectFill" src="@/static/images/me-contract.png" />
          <span>客服热线</span>
        </div>
        <div class="i-mdi-chevron-right h-4 w-4 text-[#A9AAAE]"></div>
      </div>
    </div>

    <div v-if="appToken" class="section !mt-[30rpx]">
      <div class="flex items-center justify-between" hover-class="press" @click="appStore.logout">
        <div class="left flex items-center gap-x-[25rpx]">
          <image mode="aspectFill" src="@/static/images/logout.png" />
          <span>退出登录</span>
        </div>
        <div class="i-mdi-chevron-right h-4 w-4 text-[#A9AAAE]"></div>
      </div>
    </div>

    <BindMobile v-model:visible="bindMobileVisible" :get-phone-number="getPhoneNumber" />

    <nut-popup v-model:visible="contractPopupVisible" round position="bottom">
      <div class="qr-popup-wrap">
        <div class="title">客服咨询</div>
        <div class="mb-[55rpx] h-[480rpx] rounded-[24rpx] bg-white px-2 py-3">
          <image class="h-full w-full" mode="aspectFill" alt="" :src="serviceInfo.service_code" />
        </div>
        <nut-button
          block
          type="primary"
          shape="square"
          @click="callPhone(serviceInfo.service_mobile)"
        >
          电话：{{ serviceInfo.service_mobile }}
        </nut-button>
      </div>
    </nut-popup>
  </AppContainer>
</template>

<script lang="ts" setup>
import { getServiceInfoRes } from '@/api'
import { useLogin } from '@/hooks/useLogin'
import { useAppStore } from '@/stores/app'
import { callPhone, getMenuButtonInfo, navTo } from '@/utils/uni'

const menuButtonInfo = getMenuButtonInfo()

const appStore = useAppStore(),
  { appUser, appToken } = storeToRefs(appStore),
  { bindMobileVisible, login, getPhoneNumber } = useLogin(),
  contractPopupVisible = ref(false),
  serviceInfo = ref({
    service_code: '',
    service_mobile: '',
  })
async function handleShowContractPopup() {
  const data = await getServiceInfoRes()
  serviceInfo.value = data
  contractPopupVisible.value = true
}
</script>

<style lang="scss" scoped>
.press {
  opacity: 0.7;
}

.userinfo {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  image {
    width: 128rpx;
    height: 128rpx;
    border-radius: 50%;
  }

  .mobile {
    font-weight: 600;
    font-size: 31rpx;
    color: rgba(0, 0, 0, 0.7);
    margin-top: 24rpx;
  }
}

.qr-popup-wrap {
  background: #edf1f9;
  padding: 36rpx 24rpx 75rpx;

  .title {
    font-size: 35rpx;
    color: rgba(0, 0, 0, 0.7);
    text-align: center;
    margin-bottom: 60rpx;
  }
}

.section {
  background: #ffffff;
  border-radius: 23rpx;
  padding: 20rpx 30rpx;
  margin: 0 24rpx;

  image {
    width: 64rpx;
    height: 64rpx;
  }

  .left > label {
    font-weight: 400;
    font-size: 31rpx;
    color: #4d5464;
  }
}
</style>
