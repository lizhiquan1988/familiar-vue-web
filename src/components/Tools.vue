<template>
  <main>
    <div class="text-container">
      <p>ツール類</p>
      <div class="button" @click="resetTaken">服薬時間リセット</div>
      <div class="spacer"></div>
      <div class="button" @click="moveToSpeech">語音 Room</div>
      <div class="spacer"></div>
      <div class="button" @click="moveToPoker">Poker</div>
      <div class="spacer"></div>
      <div class="button" @click="goToPlayVideoPage">ピッピ ライブへ</div>
      <div class="spacer"></div>
      <div class="button" @click="goToAdmin">小程序后台管理</div>
      <div class="button_margin" @click="goToTop">トップに戻る</div>
    </div>
  </main>
</template>

<script>
import FamiliarService from "../services/FamiliarService";

export default {
  name: "ToolsPage",
  methods: {
    resetTaken() {
      FamiliarService.resetTaken().then(response => {
        if (response.data === "ok") {
          this.Toast("今日の服薬をリセットしました。", 3000);
        }
      });
    },
    moveToSpeech() {
      this.$router.push({name: "speechToText"});
    },
    moveToPoker() {
      this.$router.push({name: "pokerGame"});
    },
    goToPlayVideoPage() {
      this.$router.push({name: "PlayVideo"});
    },
    goToAdmin() {
      this.$router.push({name: "adminManagement"});
    },
    goToTop() {
      this.$router.push({name: "top"});
    },
    Toast(msg, duration) {
      const toastDuration = isNaN(duration) ? 3000 : duration;
      const message = document.createElement("div");
      message.innerHTML = msg;
      message.style.cssText = "font-size: .64rem;color: rgb(255, 0, 0);background-color: rgba(255, 255, 0, 0.6);padding: 10px 15px;margin: 0 0 0 -60px;border-radius: 4px;position: fixed;border: 2px solid rgb(255,194,64);top: 50%;left: 50%;width: 130px;text-align: center;";
      document.body.appendChild(message);
      setTimeout(() => {
        message.style.opacity = "0";
        setTimeout(() => {
          if (message.parentNode) {
            message.parentNode.removeChild(message);
          }
        }, 500);
      }, toastDuration);
    }
  }
};
</script>

<style scoped>
.text-container {
  max-width: 500px;
  display: flex;
  flex-direction: column;
  text-align: left;
  align-items: flex-start;
  border: 1px solid darkgrey;
  border-radius: 10px;
  padding: 0 20px 20px;
  margin: 10px auto;
}

.button,
.button_margin {
  padding-left: 2px;
  padding-right: 2px;
  border-radius: 10px;
  display: inline-block;
  border: 2px solid rgb(255, 194, 64);
  background: linear-gradient(to bottom, rgb(255, 244, 92), rgb(240, 229, 86));
}

.button_margin {
  margin-top: 15px;
}

.spacer {
  height: 15px;
}
</style>
