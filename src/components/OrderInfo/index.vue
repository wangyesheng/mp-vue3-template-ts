<template>
  <div class="order-summary-card">
    <div v-if="type == 2 && settle == 0" class="reason-wrap">
      <div class="reason-tag" :class="[unsettleReason.type]">
        <span
          class="text-[26rpx]"
          :class="[unsettleReason.key == 3 ? 'i-mdi-close-circle-outline' : 'i-mdi-clock-outline']"
        />
        <span>{{ unsettleReason.reason ?? unsettleReason.label }}</span>
      </div>
      <span v-if="[0, 3].includes(unsettleReason.key)" @click="navTo('/pages/invoice/index')">
        点击去处理
      </span>
    </div>
    <div class="card-top">
      <div class="service-name-price">
        <span>
          {{ data?.service_name }}
        </span>
        <span class="total-price">¥ {{ priceInfo.value }}</span>
      </div>
      <div class="card-footer">
        <div>{{ data?.vehicle_type }}</div>
        <div class="fee">{{ priceInfo.label }}</div>
      </div>
    </div>
    <nut-divider />
    <div class="card-bottom">
      <div class="order-row">
        <span>订单号：{{ data?.order_sn }}</span>
        <span class="ml-1 text-[var(--uvt-primary-color)]" @click.stop="copy(data?.order_sn!)">
          复制
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { INVOICE_MAP } from '@/const'
import { copy, navTo } from '@/utils/uni'

interface IProps {
  data?: Partial<IOrderItem>
  type?: string | number
  orderType?: 'hour' | 'reward'
  settle?: string | number
}
const props = withDefaults(defineProps<IProps>(), {
  type: 1,
  data: () => ({}),
  orderType: 'hour',
  settle: 0,
})

const priceInfo = computed(() =>
  props.orderType == 'hour'
    ? {
        value: props.data.hour_price,
        label: '工时费',
      }
    : {
        value: props.data.reward_price,
        label: '奖励金',
      },
)

const unsettleReason = computed(() => {
  const key = props.orderType == 'hour' ? 'is_hour_invoiced' : 'is_reward_invoiced'
  return INVOICE_MAP[props.data[key]]
})
</script>
