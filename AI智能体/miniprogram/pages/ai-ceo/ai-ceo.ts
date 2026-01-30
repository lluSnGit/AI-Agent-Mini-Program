Page({
  data: {
    scenarios: [
      {
        id: 1,
        icon: '💻',
        iconClass: 'icon-blue',
        tag: '效率提升',
        tagClass: 'tag-blue',
        title: '核心办公与流程自动化',
        description: '旨在将员工从重复的电脑操作中解放出来。通过自然语言指令，瞬间完成文件整理、邮件分类与报表生成。',
        skills: ['文件批量整理器', '邮件自动分类', '数据报表生成器'],
        exampleClass: 'example-blue',
        example: '你只需说"把昨天市场部发来的所有报价单PDF，按客户名分类存到\'2024年5月报价\'文件夹"，它就会自动完成。根据预设规则（如发件人、关键词），自动分类新邮件并发送标准回复。'
      },
      {
        id: 2,
        icon: '📊',
        iconClass: 'icon-indigo',
        tag: '决策辅助',
        tagClass: 'tag-indigo',
        title: '数据获取与市场洞察',
        description: '让企业能更便捷地监控外部信息，辅助决策。低成本实现市场情报自动化收集，快速应对外部变化。',
        skills: ['竞品价格监控', '行业新闻摘要', '舆情追踪'],
        exampleClass: 'example-indigo',
        example: '自动每日爬取指定竞争对手的产品价格页面，将变动情况整理成表格或图表发给你。自动抓取预设的行业新闻源，生成一份包含核心观点的每日简报。'
      },
      {
        id: 3,
        icon: '💬',
        iconClass: 'icon-pink',
        tag: '增长引擎',
        tagClass: 'tag-pink',
        title: '客户互动与营销辅助',
        description: '增强与客户的连接，提升营销内容的产出效率。规模化内容创作能力，优化客户体验。',
        skills: ['咨询智能路由', '文案批量生成', '社群自动回复'],
        exampleClass: 'example-pink',
        example: '在收到如微信/TG群的客户咨询时，能根据问题关键词（如"价格"、"售后"），自动@相应负责人或回复预设答案。根据产品卖点，批量生成不同平台风格的宣传文案草稿。'
      },
      {
        id: 4,
        icon: '🖥️',
        iconClass: 'icon-teal',
        tag: '技术保障',
        tagClass: 'tag-teal',
        title: 'IT与开发运维支持',
        description: '对于有技术团队的中小企业，这些技能能成为开发者的"副驾驶"。实现基础运维工作的自动化，让开发者更专注核心业务。',
        skills: ['日志监控告警', '代码自动备份', 'API健康检查'],
        exampleClass: 'example-teal',
        example: '监控服务器日志，出现"Error"等关键词时，自动发送告警到指定聊天群。在每天凌晨自动备份代码库到指定位置，并发送成功/失败通知。'
      }
    ],
    steps: [
      { num: 1, title: '指令下达', desc: '使用自然语言描述需求，无需编程知识。' },
      { num: 2, title: '智能解析', desc: 'AI 智能体理解意图，自动规划执行路径。' },
      { num: 3, title: '自动执行', desc: '跨软件、跨平台协同操作，完成任务并反馈。' }
    ],
    values: [
      { icon: '⏰', iconClass: 'icon-green', title: '时间节省', desc: '直接节省人工操作时间，减少因重复劳动导致的错误。' },
      { icon: '🎯', iconClass: 'icon-purple', title: '精准聚焦', desc: '特别适合行政、财务、销售支持等岗位，释放人力价值。' },
      { icon: '🚀', iconClass: 'icon-orange', title: '敏捷响应', desc: '低成本市场情报收集，帮助中小企业快速应对外部变化。' }
    ],
    formData: {
      name: '',
      email: '',
      message: ''
    }
  },

  onStartTap() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    })
  },

  onDemoTap() {
    wx.showToast({
      title: '演示视频即将上线',
      icon: 'none'
    })
  },

  onNameInput(e: WechatMiniprogram.Input) {
    this.setData({
      'formData.name': e.detail.value
    })
  },

  onEmailInput(e: WechatMiniprogram.Input) {
    this.setData({
      'formData.email': e.detail.value
    })
  },

  onMessageInput(e: WechatMiniprogram.Input) {
    this.setData({
      'formData.message': e.detail.value
    })
  },

  onSubmitForm() {
    const { name, email, message } = this.data.formData
    if (!name || !email || !message) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      })
      return
    }
    wx.showToast({
      title: '提交成功，我们会尽快联系您',
      icon: 'none'
    })
    this.setData({
      formData: { name: '', email: '', message: '' }
    })
  },

  onShareAppMessage() {
    return {
      title: 'AI数智总裁 - AI智能体驱动的增长引擎',
      path: '/pages/ai-ceo/ai-ceo'
    }
  },

  onShareTimeline() {
    return {
      title: 'AI数智总裁 - AI智能体驱动的增长引擎',
      query: ''
    }
  }
})

