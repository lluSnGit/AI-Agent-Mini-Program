import { openServiceOrdersPage, type ServiceOrderRecord } from '../../utils/service-orders'

Component({
  properties: {
    order: {
      type: Object,
      value: {} as Record<string, unknown>
    }
  },
  methods: {
    openLatestOrder() {
      const order = this.properties.order as ServiceOrderRecord | null

      if (!order?.id) {
        return
      }

      openServiceOrdersPage(order.id)
    },
    openOrders() {
      openServiceOrdersPage()
    }
  }
})
