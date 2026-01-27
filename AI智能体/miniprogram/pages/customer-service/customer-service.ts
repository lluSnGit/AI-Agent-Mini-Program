import { sendDifyMessage, sendDifyMessageStream, getAccessToken, setAccessToken, clearTokens } from '../../utils/api'

interface Message {
  id: string
  type: 'user' | 'assistant'
  content: string
  timestamp: number
}

Page({
  data: {
    messages: [] as Message[],
    inputText: '',
    loading: false,
    conversationId: null as string | null,
    isLoggedIn: false,
    accessToken: '',
    showTokenInput: false,
    useStreamMode: false // 是否使用流式模式（打字机效果）
  },

  onLoad() {
    // 先检查登录状态
    const token = getAccessToken()
    const isValidToken = token && token.length > 50
    
    this.setData({
      isLoggedIn: !!isValidToken,
      accessToken: token || '',
      showTokenInput: !isValidToken
    })
    
    // 添加欢迎消息
    this.addMessage('assistant', '您好！我是AI智能客服，有什么可以帮助您的吗？')
  },

  onShow() {
    this.checkLoginStatus()
  },

  checkLoginStatus() {
    const token = getAccessToken()
    const isValidToken = token && token.length > 50
    console.log('检查登录状态:', { hasToken: !!token, tokenLength: token?.length || 0, isValidToken })
    
    if (token && !isValidToken) {
      console.warn('检测到无效token，已清除')
      clearTokens()
      this.setData({
        isLoggedIn: false,
        accessToken: '',
        showTokenInput: true
      })
    } else {
      this.setData({
        isLoggedIn: !!isValidToken,
        accessToken: token || ''
      })
    }
  },

  onTokenInput(e: WechatMiniprogram.InputEvent) {
    this.setData({
      accessToken: e.detail.value
    })
  },

  onSaveToken() {
    const token = this.data.accessToken.trim()
    if (!token) {
      wx.showToast({
        title: 'Token不能为空',
        icon: 'none'
      })
      return
    }
    setAccessToken(token)
    wx.showToast({
      title: 'Token已保存',
      icon: 'success'
    })
    this.setData({
      showTokenInput: false,
      isLoggedIn: true
    })
    this.checkLoginStatus()
  },

  toggleTokenInput() {
    this.setData({
      showTokenInput: !this.data.showTokenInput
    })
  },

  goToLogin() {
    wx.navigateTo({
      url: '/pages/login/login'
    })
  },

  clearTokenAndRelogin() {
    wx.showModal({
      title: '提示',
      content: '确定要清除当前Token吗？',
      success: (res) => {
        if (res.confirm) {
          clearTokens()
          this.checkLoginStatus()
          wx.showToast({
            title: 'Token已清除',
            icon: 'success'
          })
        }
      }
    })
  },

  // 格式化时间
  formatTime(timestamp: number): string {
    const date = new Date(timestamp)
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')
    return `${hours}:${minutes}`
  },

  // 添加消息到列表
  addMessage(type: 'user' | 'assistant', content: string) {
    const timestamp = Date.now()
    const message: Message = {
      id: `msg_${timestamp}_${Math.random()}`,
      type,
      content,
      timestamp: timestamp,
      formattedTime: this.formatTime(timestamp)
    }
    this.setData({
      messages: [...this.data.messages, message]
    })
    // 滚动到底部
    this.scrollToBottom()
  },

  // 更新最后一条消息（用于流式显示）
  updateLastMessage(content: string) {
    const messages = this.data.messages
    if (messages.length > 0 && messages[messages.length - 1].type === 'assistant') {
      messages[messages.length - 1].content = content
      this.setData({
        messages: messages
      })
      this.scrollToBottom()
    }
  },

  // 滚动到底部
  scrollToBottom() {
    setTimeout(() => {
      wx.pageScrollTo({
        scrollTop: 99999,
        duration: 300
      })
    }, 100)
  },

  // 输入文本
  onInput(e: WechatMiniprogram.InputEvent) {
    this.setData({
      inputText: e.detail.value
    })
  },

  // 发送消息
  async onSend() {
    const token = getAccessToken()
    if (!token || token.length < 50) {
      wx.showModal({
        title: 'Token无效',
        content: '您的Access Token无效或已过期，请重新登录或输入有效Token。',
        showCancel: false,
        success: () => {
          this.setData({ 
            showTokenInput: true,
            isLoggedIn: false
          })
        }
      })
      return
    }

    const query = this.data.inputText.trim()
    if (!query) {
      wx.showToast({
        title: '请输入问题',
        icon: 'none'
      })
      return
    }

    // 添加用户消息
    this.addMessage('user', query)
    this.setData({
      inputText: '',
      loading: true
    })

    // 添加占位的助手消息（用于流式显示）
    if (this.data.useStreamMode) {
      this.addMessage('assistant', '')
    }

    try {
      if (this.data.useStreamMode) {
        // 流式模式（带打字机效果）
        const result = await sendDifyMessageStream(
          query,
          this.data.conversationId,
          {},
          // onDelta - 接收到增量内容
          (data) => {
            const messages = this.data.messages
            if (messages.length > 0 && messages[messages.length - 1].type === 'assistant') {
              const currentContent = messages[messages.length - 1].content || ''
              this.updateLastMessage(currentContent + (data.content || ''))
            }
            if (data.conversation_id) {
              this.setData({
                conversationId: data.conversation_id
              })
            }
          },
          // onDone - 接收完成
          (data) => {
            console.log('消息完成:', data)
            if (data.conversation_id) {
              this.setData({
                conversationId: data.conversation_id
              })
            }
            this.setData({
              loading: false
            })
          },
          // onError - 发生错误
          (error) => {
            console.error('流式消息错误:', error)
            this.setData({
              loading: false
            })
            const messages = this.data.messages
            const lastMessage = messages[messages.length - 1]
            if (lastMessage && lastMessage.type === 'assistant' && !lastMessage.content) {
              // 如果最后一条消息是空的助手消息，更新为错误信息
              lastMessage.content = `错误: ${error.detail}`
              this.setData({
                messages: messages
              })
            } else {
              this.addMessage('assistant', `错误: ${error.detail}`)
            }
          }
        )
      } else {
        // 阻塞模式
        const result = await sendDifyMessage(query, this.data.conversationId)
        
        console.log('Dify响应:', result)
        
        if (result.answer) {
          // 阻塞模式，直接添加完整消息
          this.addMessage('assistant', result.answer)
        } else {
          this.addMessage('assistant', '抱歉，我没有收到回复。')
        }

        if (result.conversation_id) {
          this.setData({
            conversationId: result.conversation_id
          })
        }

        this.setData({
          loading: false
        })
      }
    } catch (error: any) {
      console.error('发送消息失败:', error)
      this.setData({
        loading: false
      })
      
      let errorMsg = error.message || '发送消息失败，请重试'
      
      if (errorMsg.includes('token') || errorMsg.includes('Token') || errorMsg.includes('401') || errorMsg.includes('无效')) {
        wx.showModal({
          title: 'Token无效',
          content: errorMsg + '\n\n请重新登录获取新的Token',
          showCancel: false,
          confirmText: '去登录',
          success: () => {
            clearTokens()
            this.checkLoginStatus()
            this.goToLogin()
          }
        })
      } else if (errorMsg.includes('404')) {
        this.addMessage('assistant', '抱歉，客服服务暂时不可用，请稍后重试。')
      } else if (errorMsg.includes('429')) {
        this.addMessage('assistant', '请求过于频繁，请稍后再试。')
      } else if (errorMsg.includes('502')) {
        this.addMessage('assistant', '客服服务暂时不可用，请稍后重试。')
      } else {
        this.addMessage('assistant', `错误: ${errorMsg}`)
      }
    }
  },

  // 切换流式模式
  toggleStreamMode() {
    this.setData({
      useStreamMode: !this.data.useStreamMode
    })
    wx.showToast({
      title: this.data.useStreamMode ? '已关闭打字机效果' : '已开启打字机效果',
      icon: 'none',
      duration: 2000
    })
  },

  // 清空对话
  clearConversation() {
    wx.showModal({
      title: '提示',
      content: '确定要清空对话记录吗？',
      success: (res) => {
        if (res.confirm) {
          this.setData({
            messages: [],
            conversationId: null
          })
          // 重新添加欢迎消息
          this.addMessage('assistant', '您好！我是AI智能客服，有什么可以帮助您的吗？')
          wx.showToast({
            title: '对话已清空',
            icon: 'success'
          })
        }
      }
    })
  },

  // 复制消息
  copyMessage(e: WechatMiniprogram.TouchEvent) {
    const index = e.currentTarget.dataset.index
    const message = this.data.messages[index]
    if (message && message.content) {
      wx.setClipboardData({
        data: message.content,
        success: () => {
          wx.showToast({
            title: '已复制',
            icon: 'success'
          })
        }
      })
    }
  }
})

