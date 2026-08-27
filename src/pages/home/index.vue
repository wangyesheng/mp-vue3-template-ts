<template>
  <app-container>
    <div class="home">
      <div class="logo mb-4 flex flex-col" :style="{ marginTop: `${menuButtonInfo.top}px` }">
        <image src="https://zhxc.topllex.com/wechat/img/logo.png" mode="aspectFill" />
        <span class="text-3"> 致力于推动全民学习与成长 </span>
      </div>
      <nut-swiper height="186" :auto-play="3000">
        <nut-swiper-item v-for="banner in banners" :key="banner.id">
          <img class="h-full w-full" draggable="false" :src="banner.image" />
        </nut-swiper-item>
      </nut-swiper>

      <nut-tabs v-model="currentGoodsType">
        <nut-tab-pane
          v-for="item in goodsTypes"
          :key="item.id"
          :title="item.name"
          :pane-key="item.id"
          :custom-class="currentGoodsType == item.id ? 'mount' : 'unmount'"
        >
          <PageList
            :ref="(ref) => setPageListRef(item, ref)"
            :api="getGoodsRes"
            :params="{ goods_type_id: currentGoodsType }"
            :active="currentGoodsType == item.id"
            :cols="2"
          >
            <template #item="{ data }">
              <div class="goods-info flex flex-col justify-between">
                <image mode="aspectFill" :src="data.image" />
                <div class="content flex flex-1 flex-col justify-between">
                  <p class="title line-clamp-2">
                    {{ data.title }}
                  </p>
                  <div class="footer">
                    <div class="price flex flex-col">
                      <span class="new">￥{{ data.price }}</span>
                      <span class="old">￥{{ data.old_price }}</span>
                    </div>
                    <nut-button
                      type="primary"
                      size="mini"
                      shape="square"
                      @click="navTo(`/pages/goods/details?id=${data.id}`, false)"
                    >
                      预约
                    </nut-button>
                  </div>
                </div>
              </div>
            </template>
          </PageList>
        </nut-tab-pane>
      </nut-tabs>
    </div>
  </app-container>
</template>

<script setup lang="ts">
import { getBannersRes, getGoodsRes, getGoodsTypesRes } from '@/api'
import { setPageListRef } from '@/components/PageList/instance'
import type { PageListInstanceHolder } from '@/components/PageList/instance'
import { getMenuButtonInfo, navTo } from '@/utils/uni'

interface GoodsType extends IGoodsTypeInfo, PageListInstanceHolder {}

const menuButtonInfo = getMenuButtonInfo()
const banners = ref<IBannerInfo[]>([]),
  goodsTypes = ref<GoodsType[]>([]),
  currentGoodsType = ref()

async function getGoodsTypes() {
  const types = await getGoodsTypesRes()
  goodsTypes.value = types.map((x) => ({ ...x, instance: null }))
}

onLoad(async () => {
  banners.value = await getBannersRes()
  await getGoodsTypes()
  currentGoodsType.value = goodsTypes.value[0]?.id || 1
})

onPullDownRefresh(getGoodsTypes)
</script>

<style lang="scss" scoped>
.home {
  padding: 0 24rpx;
  position: relative;
  .logo {
    image {
      width: 168rpx;
      height: 56rpx;
    }
    label {
      font-weight: 500;
      font-size: 21rpx;
      color: #1d1d1d;
    }
  }
  ::v-deep() {
    .nut-tabs {
      margin-top: 30rpx;

      .nut-tabs__titles {
        background: transparent !important;
      }

      .nut-tab-pane {
        padding: 0 !important;
        margin-top: 20rpx !important;
        background: transparent !important;

        &.mount {
          height: 100% !important;
        }

        &.unmount {
          height: 0 !important;
        }
      }
    }
  }

  .goods-info {
    min-height: 458rpx;
    background: #ffffff;
    border-radius: 15rpx;

    image {
      width: 346rpx;
      height: 288rpx;
      border-top-left-radius: 15rpx;
      border-top-right-radius: 15rpx;
    }

    .content {
      padding: 16rpx 6rpx;
      .title {
        font-size: 27rpx;
        color: #3a3a3c;
        height: 80rpx;
        display: flex;
        align-items: center;
      }

      .footer {
        margin-top: 10rpx;
        display: flex;
        justify-content: space-between;
        align-items: center;

        .price {
          .new {
            font-weight: bold;
            font-size: 28rpx;
            color: #2064fa;
            margin-right: 6rpx;
          }

          .old {
            font-weight: 400;
            font-size: 20rpx;
            color: rgba(0, 0, 0, 0.4);
            text-decoration-line: line-through;
          }
        }
      }
    }
  }
}
</style>
