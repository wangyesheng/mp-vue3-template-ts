<template>
  <AppContainer>
    <div class="order-details">
      <div class="section status p-[30rpx]">
        <div class="flex items-center">
          <span
            v-if="orderInfo.status == 2"
            class="i-mdi-checkbox-marked-circle text-[46rpx] text-[var(--uvt-primary-color)]"
          />
          <span v-else class="i-mdi-clock-time-three-outline text-[46rpx] text-[#FFA326]" />
          <span
            v-if="orderInfo.status == 2"
            class="ml-[24rpx] text-[35rpx] font-bold text-[var(--uvt-primary-color)]"
          >
            {{ orderInfo.status_text }}
          </span>
          <span v-else class="ml-[24rpx] text-[35rpx] font-bold text-[#FFA326]">
            {{ orderInfo.status_text }}
          </span>
        </div>
        <div class="desc">
          <div v-if="orderInfo.status == 0" class="remaining flex items-center">
            <span> 剩余时间： </span>
            <nut-countdown format="mm:ss" :end-time="getCountdownEnd(orderInfo)" />
          </div>

          <span v-else>{{ ORDER_STATUS_MAP[orderInfo.status!]?.desc }}</span>
        </div>
      </div>
      <div class="section mt-[20rpx] px-[15rpx] py-[20rpx]">
        <div class="layer flex-col">
          <OrderInfo :data="orderInfo" />
        </div>

        <div v-if="orderInfo.status != 4">
          <div class="layer">
            <span class="label">付款金额</span>
            <span class="value">￥{{ orderInfo.price }}</span>
          </div>

          <div class="layer">
            <span class="label">订单编号</span>
            <div class="value">
              <span>{{ orderInfo.order_sn }}</span>
              <nut-divider direction="vertical"></nut-divider>
              <span @click="copy(orderInfo.order_sn!)">复制</span>
            </div>
          </div>

          <div class="layer">
            <span class="label">支付方式</span>
            <span class="value">微信</span>
          </div>
          <div class="layer">
            <span class="label">支付时间</span>
            <span class="value">{{ orderInfo.pay_time ?? '-' }}</span>
          </div>
          <div class="layer">
            <span class="label">下单时间</span>
            <span class="value">{{ orderInfo.createtime ?? '-' }}</span>
          </div>
          <div class="layer">
            <span class="label">预约时间</span>
            <span class="value">{{ orderInfo.reserve_time ?? '-' }}</span>
          </div>
        </div>
        <div v-else>
          <div class="layer">
            <span class="label">订单编号</span>
            <div class="value">
              <span>{{ orderInfo.order_sn }}</span>
              <nut-divider direction="vertical"></nut-divider>
              <span @click="copy(orderInfo.order_sn!)">复制</span>
            </div>
          </div>
          <div class="layer">
            <span class="label">服务编号</span>
            <div class="value">
              <span>{{ orderInfo.order_sn }}</span>
              <nut-divider direction="vertical"></nut-divider>
              <span @click="copy(orderInfo.after_info.after_order_sn!)">复制</span>
            </div>
          </div>
          <div class="layer">
            <span class="label">申请时间</span>
            <span class="value">{{ orderInfo.after_info.createtime ?? '-' }}</span>
          </div>
          <div class="layer">
            <span class="label">服务类型</span>
            <span class="value">{{ orderInfo.after_info.after_type ?? '-' }}</span>
          </div>
          <div class="layer">
            <span class="label">申请原因</span>
            <span class="value">{{ orderInfo.after_info.after_reason ?? '-' }}</span>
          </div>
          <div class="layer">
            <span class="label">服务状态</span>
            <span class="value">{{ orderInfo.after_info.status_text ?? '-' }}</span>
          </div>
        </div>
      </div>
    </div>

    <div v-if="['1', '2'].includes(orderInfo.status as string)" class="footer">
      <div class="inner">
        <nut-button shape="square" @click="navTo(`/pages/order/aftersale?id=${orderInfo.id}`)">
          申请售后
        </nut-button>
      </div>
    </div>
  </AppContainer>
</template>

<script setup lang="ts">
import { getOrderInfoRes } from '@/api'
import { ORDER_STATUS_MAP } from '@/const'
import { copy, navTo } from '@/utils/uni'
import dayjs from 'dayjs'

const orderInfo = ref<Partial<IOrderInfo>>({})

function getCountdownEnd(data: Partial<IOrderInfo>) {
  if (data?.createtime) return dayjs(data?.createtime).unix() * 1000 + 15 * 60 * 1000
}

onLoad(async ({ id }: { id?: string | undefined } = {}) => {
  try {
    uni.showLoading({
      title: '加载中...',
      mask: true,
    })
    const data = await getOrderInfoRes(id!)
    orderInfo.value = data
    if (orderInfo.value.status == 4) uni.setNavigationBarTitle({ title: '服务详情' })
  } finally {
    uni.hideLoading()
  }
})
</script>

<style lang="scss" scoped>
.order-details {
  padding: 24rpx;

  .section {
    background: #ffffff;
    border-radius: 23rpx;

    .layer {
      padding: 32rpx 20rpx;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 400;
      font-size: 31rpx;

      &:not(:last-child) {
        border-bottom: 2rpx solid #ececec;
      }

      .label {
        color: #1d1d1d;
      }

      .value {
        color: #5f5f5f;
        font-size: 28rpx;
      }
    }

    .desc {
      font-weight: 500;
      font-size: 23rpx;
      color: rgba(0, 0, 0, 0.4);
      margin-left: 70rpx;
      margin-top: 10rpx;
    }

    .info {
      .middle {
        width: 65%;

        .title {
          font-size: 31rpx;
          color: #000000;
        }
        .guide {
          font-weight: 500;
          font-size: 23rpx;
          color: rgba(0, 0, 0, 0.4);
        }
      }

      .total {
        font-weight: 500;
        font-size: 23rpx;
        color: rgba(0, 0, 0, 0.4);
      }
    }

    .price {
      width: 100%;
      font-weight: bold;
      font-size: 27rpx;
      color: rgba(0, 0, 0, 0.7);
      text-align: right;
      margin-top: 25rpx;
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

    :deep() {
      .nut-button {
        // width: 70% !important;

        background: #f2f4f8 !important;
        border: 1rpx solid #d8d8d8 !important;
        color: #4d5464;
      }
    }
  }
}
</style>
