<template>
  <div class="orde-info" @click="emit('click')">
    <div class="content flex items-center justify-between gap-x-1">
      <div class="relative w-[100rpx] self-stretch">
        <image
          class="absolute inset-0 h-full w-full rounded-md"
          mode="aspectFill"
          :src="data?.image"
        />
      </div>
      <div class="middle flex flex-col">
        <span class="title mb-[10rpx]" :class="showFullTitle ? 'line-clamp-1' : ''">
          {{ data.title }}
        </span>
        <span class="guide line-clamp-2">{{ data.goods_info?.guide }}</span>
      </div>
      <div class="right">
        <div v-if="showStatus" class="status" :class="ORDER_STATUS_MAP[data.status!].type">
          {{ data.status_text }}
        </div>
        <div class="total">共 {{ data.number }} 件</div>
      </div>
    </div>
    <div class="price">合计：￥{{ data.price }}</div>
  </div>
</template>

<script setup lang="ts">
import { ORDER_STATUS_MAP } from '@/const'

interface IProps {
  data?: Partial<IOrderInfo>
  showStatus?: boolean
  showFullTitle?: boolean
}
withDefaults(defineProps<IProps>(), {
  data: () => ({}),
  showStatus: false,
  showFullTitle: false,
})

const emit = defineEmits<{
  // 对象的值类型是元组（tuple），代表 emit 时传递的参数列表类型
  click: [] // emit('click') — 无参数
  // change: [id: number] // emit('change', 1) — 一个参数
  // update: [id: number, name: string] // emit('update', 1, '张三') — 两个参数
}>()
</script>

<style lang="scss" scoped>
.orde-info {
  .content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    column-gap: 8rpx;
    margin-bottom: 25rpx;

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

    .right {
      .status {
        padding: 5rpx 15rpx;
        border-radius: 22rpx;
        font-weight: 500;
        font-size: 20rpx;
        margin-bottom: 12rpx;

        &.todo {
          background: #fff1dd;
          color: #ffa525;
        }

        &.refund {
          background: #efefef;
          color: rgba(0, 0, 0, 0.4);
        }

        &.verification {
          background: #e6eeff;
          color: #2064fa;
        }

        &.aftersale {
          background: #fff1e4;
          color: #d0a173;
        }

        &.complete {
          background: #f6ffed;
          color: #389e0d;
        }
      }

      .total {
        font-weight: 500;
        font-size: 23rpx;
        color: rgba(0, 0, 0, 0.4);
        text-align: right;
      }
    }
  }

  .price {
    width: 100%;
    font-weight: bold;
    font-size: 27rpx;
    color: rgba(0, 0, 0, 0.7);
    text-align: right;
  }
}
</style>
