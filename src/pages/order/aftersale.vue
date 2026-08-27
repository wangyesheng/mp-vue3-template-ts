<template>
  <AppContainer>
    <div class="order-details">
      <div class="section">
        <OrderInfo show-status :data="orderInfo" />
      </div>

      <div class="section mt-2">
        <div class="layer" hover-class="press">
          <span>售后类型</span>
          <div class="value" @click="handleShowPopup(1)">
            <span class="mr-3">{{ popupInfo.selectedType || '请选择' }}</span>
            <span class="i-mdi-chevron-right h-4 w-4 text-[#A9AAAE]"></span>
          </div>
        </div>
        <div class="layer" hover-class="press">
          <span>申请原因</span>
          <div class="value" @click="handleShowPopup(2)">
            <span class="mr-3">{{ popupInfo.selectedReason || '请选择' }}</span>
            <span class="i-mdi-chevron-right h-4 w-4 text-[#A9AAAE]"></span>
          </div>
        </div>
      </div>

      <div class="section mt-2">
        <div class="layer question flex-col">
          <span class="label">问题描述与凭证</span>
          <nut-textarea
            v-model="aftersaleReqData.after_explain"
            limit-show
            autosize
            placeholder="请输入文字"
            :rows="5"
            :max-length="100"
          />
        </div>

        <div class="images">
          <div class="flex items-center">
            <div
              v-for="(url, index) in aftersaleReqData._after_images_list"
              :key="url"
              class="image-holder"
            >
              <image
                class="mr-3 h-[64rpx] w-[66rpx] rounded-sm"
                mode="aspectFill"
                :src="url"
                @click="previewImage(index, aftersaleReqData._after_images_list!)"
              />
              <span class="icon i-mdi-close-circle" @click="handleRemoveImage(index)"></span>
            </div>
            <image
              v-if="aftersaleReqData._after_images_list!.length < 3"
              class="mr-3 h-[64rpx] w-[66rpx]"
              mode="aspectFill"
              src="@/static/images/upload.png"
              @click="onChooseImage()"
            />
            <span class="font-400 text-[27rpx] text-[#343840]">
              图片 {{ aftersaleReqData._after_images_list!.length }}/3
            </span>
          </div>
        </div>
      </div>

      <nut-popup v-model:visible="popupInfo.visible" safe-area-inset-bottom position="bottom">
        <nut-picker
          v-if="popupInfo.key == 1"
          v-model="popupInfo.selectedTypes"
          title=" 选择售后类型"
          :columns="popupInfo.types"
          @confirm="onPopupConfirm"
          @cancel="popupInfo.visible = false"
        />
        <nut-picker
          v-else
          v-model="popupInfo.selectedReasons"
          title="选择申请原因"
          :columns="popupInfo.reasons"
          @confirm="onPopupConfirm"
          @cancel="popupInfo.visible = false"
        />
      </nut-popup>
    </div>

    <div class="footer">
      <div class="inner">
        <nut-button block type="primary" size="large" shape="square" @click="handleApplyAfterSale">
          提交
        </nut-button>
      </div>
    </div>
  </AppContainer>
</template>

<script setup lang="ts">
import {
  applyAfterSaleRes,
  getAfterSaleReasonsRes,
  getAfterSaleTypesRes,
  getOrderInfoRes,
} from '@/api'
import { useUploader } from '@/hooks/useUploader'
import { previewImage } from '@/utils/uni'
import { debounce } from 'es-toolkit'
import type { PickerBaseEvent } from 'nutui-uniapp'

const { upload } = useUploader()

const orderInfo = ref<Partial<IOrderInfo>>({}),
  aftersaleReqData = ref<Partial<IAfterSaleReqData>>({
    _after_images_list: [],
    after_images: [],
  }),
  popupInfo = ref({
    visible: false,
    key: 1,
    types: [],
    reasons: [],
    selectedTypes: [],
    selectedType: '',
    selectedReasons: [],
    selectedReason: '',
  })

const handleApplyAfterSale = debounce(async () => {
  await applyAfterSaleRes({
    order_id: orderInfo.value.id!,
    after_type: popupInfo.value.selectedType,
    after_reason: popupInfo.value.selectedReason,
    after_explain: aftersaleReqData.value.after_explain!,
    after_images: (aftersaleReqData.value.after_images as string[]).join(),
  })
  uni.reLaunch({
    url: '/pages/order/index?type=4',
  })
}, 500)

async function handleShowPopup(key: number) {
  popupInfo.value.key = key

  if (key == 1 && popupInfo.value.types.length == 0) {
    const data = await getAfterSaleTypesRes()
    popupInfo.value.types = data
  }

  if (key == 2 && popupInfo.value.reasons.length == 0) {
    const data = await getAfterSaleReasonsRes()
    popupInfo.value.reasons = data
  }

  popupInfo.value.visible = true
}

function onPopupConfirm({ selectedOptions, selectedValue }: PickerBaseEvent) {
  if (popupInfo.value.key == 1) {
    ;(popupInfo.value.selectedTypes as (string | number)[]) = selectedValue
    popupInfo.value.selectedType = selectedOptions[0].text as string
  } else {
    ;(popupInfo.value.selectedReasons as (string | number)[]) = selectedValue
    popupInfo.value.selectedReason = selectedOptions[0].text as string
  }
  popupInfo.value.visible = false
}

function onChooseImage() {
  uni.chooseImage({
    count: 3 - aftersaleReqData.value.after_images!.length,
    sourceType: ['camera', 'album'],
    sizeType: ['compressed'],
    async success(res) {
      const data = await Promise.all((res.tempFilePaths as string[]).map((path) => upload(path)))
      aftersaleReqData.value._after_images_list!.push(data[0].fullUrl)
      ;(aftersaleReqData.value.after_images as string[]).push(data[0].url)
    },
    fail(err) {
      console.log('拍照失败:', err)
    },
  })
}

function handleRemoveImage(index: number) {
  aftersaleReqData.value._after_images_list?.splice(index, 1)
  ;(aftersaleReqData.value.after_images as string[]).splice(index, 1)
}

onLoad(async ({ id = '18' }: { id?: string | undefined } = {}) => {
  try {
    uni.showLoading({
      title: '加载中...',
      mask: true,
    })
    const data = await getOrderInfoRes(id!)
    orderInfo.value = data
  } finally {
    uni.hideLoading()
  }
})
</script>

<style lang="scss" scoped>
.order-details {
  padding: 24rpx 24rpx 200rpx;

  .section {
    background: #ffffff;
    border-radius: 23rpx;
    padding: 20rpx 15rpx;

    .layer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 400;
      font-size: 31rpx;
      color: #1d1d1d;
      padding: 30rpx;

      &.press {
        opacity: 0.7;
      }

      &:not(:last-child) {
        border-bottom: 2rpx solid #ececec;
      }

      &.question {
        .label {
          align-self: flex-start;
          margin-bottom: 25rpx;
        }

        :deep() {
          .nut-textarea {
            background: #f9f9f9;
            border-radius: 16rpx;
            padding: 15rpx 20rpx !important;
            overflow: hidden;

            .nut-textarea__textarea {
              font-size: 31rpx;
              color: #334155;
              min-height: 335rpx;
            }
          }
        }
      }

      .value {
        display: flex;
        align-items: center;
      }
    }
    .images {
      margin-top: 25rpx;

      .image-holder {
        position: relative;

        .icon {
          position: absolute;
          top: -20rpx;
          right: 2rpx;
          color: #dcdcdc !important;
        }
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
    justify-content: flex-end;
    align-items: center;
    column-gap: 20rpx;
  }
}
</style>
