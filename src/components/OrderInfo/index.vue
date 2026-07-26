<template>
  <div class="order-summary-card">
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
import { copy } from '@/utils/uni'

interface IProps {
  data?: Partial<IOrderItem>
  type?: string | number
  orderType?: 'hour' | 'reward'
}
const props = withDefaults(defineProps<IProps>(), {
  type: 1,
  data: () => ({}),
  orderType: 'hour',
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
</script>
