<template>
  <main class="container">
    <header class="page-heading">
      <h1 class="page-title">上架卡牌</h1>
      <p class="page-subtitle">依次维护卡牌类型、产品系列和包装规格</p>
    </header>

    <p v-if="errorMessage" class="message error-message" role="alert">{{ errorMessage }}</p>
    <p v-if="successMessage" class="message success-message" role="status">{{ successMessage }}</p>

    <section class="card">
      <h2 class="card-title">卡牌类型</h2>
      <label class="sr-only" for="category">选择卡牌类型</label>
      <select
        id="category"
        class="picker"
        :value="selectedCategoryId"
        :disabled="saving || loadingCategories || !categoryList.length"
        @change="onCategoryChange"
      >
        <option value="" disabled>选择已有类型</option>
        <option v-for="category in categoryList" :key="category.id" :value="String(category.id)">
          {{ category.categoryName }}
        </option>
      </select>
      <div class="add-row">
        <input
          v-model="categoryName"
          class="input"
          type="text"
          maxlength="50"
          placeholder="输入新卡牌类型"
          :disabled="saving"
        >
        <button
          class="add-button"
          type="button"
          :disabled="saving || !categoryName.trim()"
          @click="addCategory"
        >添加</button>
      </div>
      <p v-if="loadingCategories" class="loading-note">正在读取卡牌类型...</p>
    </section>

    <section class="card">
      <h2 class="card-title">产品系列</h2>
      <label class="sr-only" for="series">选择产品系列</label>
      <select
        id="series"
        class="picker"
        :value="selectedSeriesId"
        :disabled="saving || loadingSeries || !seriesList.length"
        @change="onSeriesChange"
      >
        <option value="" disabled>选择已有系列</option>
        <option v-for="series in seriesList" :key="series.id" :value="String(series.id)">
          {{ series.seriesName }}
        </option>
      </select>
      <div class="add-row">
        <input
          v-model="seriesName"
          class="input"
          type="text"
          maxlength="100"
          placeholder="输入新产品系列"
          :disabled="saving || !selectedCategoryId"
        >
        <button
          class="add-button"
          type="button"
          :disabled="saving || !selectedCategoryId || !seriesName.trim()"
          @click="addSeries"
        >添加</button>
      </div>
      <p v-if="loadingSeries" class="loading-note">正在读取系列...</p>
    </section>

    <section class="card">
      <h2 class="card-title">包装规格和展示图片</h2>
      <label class="sr-only" for="spec">选择包装规格</label>
      <select
        id="spec"
        class="picker"
        :value="selectedSpecId"
        :disabled="saving || loadingSpecs || !specList.length"
        @change="onSpecChange"
      >
        <option value="" disabled>选择已有规格</option>
        <option v-for="spec in specList" :key="spec.id" :value="String(spec.id)">
          {{ spec.specName }}（{{ spec.unit || "盒" }}）
        </option>
      </select>
      <div class="add-row">
        <input
          v-model="specName"
          class="input"
          type="text"
          maxlength="50"
          placeholder="输入新包装规格，例如：原膜"
          :disabled="saving || !selectedSeriesId"
        >
        <button
          class="add-button"
          type="button"
          :disabled="saving || !selectedSeriesId || !specName.trim() || !specUnit.trim()"
          @click="addSpec"
        >添加</button>
      </div>
      <label class="unit-label" for="spec-unit">数量单位</label>
      <div class="add-row unit-row">
        <input
          id="spec-unit"
          v-model="specUnit"
          class="input"
          type="text"
          maxlength="20"
          placeholder="输入数量单位，例如：盒、包、套"
          :disabled="saving || !selectedSeriesId"
        >
        <button
          v-if="selectedSpecId"
          class="add-button"
          type="button"
          :disabled="saving || !specUnit.trim()"
          @click="saveSpecUnit"
        >保存单位</button>
      </div>

      <div class="image-editor">
        <div v-if="imagePreview || selectedGallery" class="spec-preview">
          <img :src="imagePreview || selectedGallery" alt="包装规格图片预览">
        </div>
        <div v-else class="spec-preview image-placeholder">图片预览</div>
        <input
          ref="imageInput"
          class="file-input"
          type="file"
          accept="image/jpeg,image/png,image/gif"
          @change="onImageSelected"
        >
        <button
          class="image-button"
          type="button"
          :disabled="saving || !selectedSeriesId"
          @click="$refs.imageInput.click()"
        >选择规格图片</button>
      </div>
      <p class="image-note">
        保存新规格时，图片会上传到卡牌展示图片目录，访问链接写入 card_spec.gallery。
      </p>
      <p v-if="loadingSpecs" class="loading-note">正在读取规格...</p>
    </section>

    <button class="back-button" type="button" @click="goToTop">トップに戻る</button>
  </main>
</template>

<script>
import FamiliarService from "../services/FamiliarService";

const responseData = response => {
  const result = response && response.data;
  if (!result || result.code !== 200) {
    throw new Error((result && result.message) || "サーバーから正常な応答がありません。");
  }
  return result.data;
};

const formatErrorMessage = error => {
  const response = error && error.response && error.response.data;
  if (response && response.message) return response.message;
  if (error && error.message) return error.message;
  return "処理に失敗しました。";
};

export default {
  name: "AdminManagement",
  data() {
    return {
      categoryList: [],
      seriesList: [],
      specList: [],
      selectedCategoryId: "",
      selectedSeriesId: "",
      selectedSpecId: "",
      selectedGallery: "",
      categoryName: "",
      seriesName: "",
      specName: "",
      specUnit: "盒",
      selectedImage: null,
      imagePreview: "",
      loadingCategories: false,
      loadingSeries: false,
      loadingSpecs: false,
      saving: false,
      errorMessage: "",
      successMessage: "",
      categoryRequestId: 0,
      seriesRequestId: 0,
      specsRequestId: 0
    };
  },
  mounted() {
    if (localStorage.getItem("adminFlag") !== "1") {
      this.$router.replace({name: "top"});
      return;
    }
    this.loadCategories();
  },
  beforeUnmount() {
    this.revokeImagePreview();
  },
  methods: {
    clearMessages() {
      this.errorMessage = "";
      this.successMessage = "";
    },
    revokeImagePreview() {
      if (this.imagePreview) {
        URL.revokeObjectURL(this.imagePreview);
        this.imagePreview = "";
      }
    },
    async loadCategories(selectId) {
      const requestId = ++this.categoryRequestId;
      this.seriesRequestId += 1;
      this.specsRequestId += 1;
      this.loadingCategories = true;
      this.loadingSeries = false;
      this.loadingSpecs = false;
      this.errorMessage = "";
      try {
        const categoryList = responseData(await FamiliarService.getCardCategories()) || [];
        if (requestId !== this.categoryRequestId) return;
        this.categoryList = categoryList;
        const selected = categoryList.find(item => String(item.id) === String(selectId))
          || categoryList[0];
        this.selectedCategoryId = selected ? String(selected.id) : "";
        this.seriesList = [];
        this.specList = [];
        this.selectedSeriesId = "";
        this.selectedSpecId = "";
        this.selectedGallery = "";
        this.clearImageSelection();
        if (selected) await this.loadSeries(selected.id);
      } catch (error) {
        if (requestId === this.categoryRequestId) {
          this.errorMessage = `读取卡牌类型失败：${formatErrorMessage(error)}`;
        }
      } finally {
        if (requestId === this.categoryRequestId) this.loadingCategories = false;
      }
    },
    async loadSeries(categoryId, selectId) {
      const requestId = ++this.seriesRequestId;
      this.loadingSeries = true;
      this.seriesList = [];
      this.specList = [];
      this.selectedSeriesId = "";
      this.selectedSpecId = "";
      this.selectedGallery = "";
      this.specsRequestId += 1;
      this.loadingSpecs = false;
      this.clearImageSelection();
      try {
        const seriesList = responseData(await FamiliarService.getCardSeries(categoryId)) || [];
        if (requestId !== this.seriesRequestId) return;
        this.seriesList = seriesList;
        const selected = seriesList.find(item => String(item.id) === String(selectId))
          || seriesList[0];
        this.selectedSeriesId = selected ? String(selected.id) : "";
        if (selected) await this.loadSpecs(selected.id);
      } catch (error) {
        if (requestId === this.seriesRequestId) {
          this.errorMessage = `读取系列失败：${formatErrorMessage(error)}`;
        }
      } finally {
        if (requestId === this.seriesRequestId) this.loadingSeries = false;
      }
    },
    async loadSpecs(seriesId, selectId) {
      const requestId = ++this.specsRequestId;
      this.loadingSpecs = true;
      this.specList = [];
      this.selectedSpecId = "";
      this.selectedGallery = "";
      this.clearImageSelection();
      try {
        const specList = responseData(await FamiliarService.getCardSpecs(seriesId)) || [];
        if (requestId !== this.specsRequestId) return;
        this.specList = specList;
        const selected = specList.find(item => String(item.id) === String(selectId))
          || specList[0];
        this.selectedSpecId = selected ? String(selected.id) : "";
        this.selectedGallery = selected ? (selected.gallery || "") : "";
        this.specUnit = selected ? (selected.unit || "盒") : "盒";
      } catch (error) {
        if (requestId === this.specsRequestId) {
          this.errorMessage = `读取规格失败：${formatErrorMessage(error)}`;
        }
      } finally {
        if (requestId === this.specsRequestId) this.loadingSpecs = false;
      }
    },
    onCategoryChange(event) {
      const categoryId = event.target.value;
      this.selectedCategoryId = categoryId;
      this.clearMessages();
      if (categoryId) this.loadSeries(categoryId);
    },
    onSeriesChange(event) {
      const seriesId = event.target.value;
      this.selectedSeriesId = seriesId;
      this.clearMessages();
      if (seriesId) this.loadSpecs(seriesId);
    },
    onSpecChange(event) {
      this.selectedSpecId = event.target.value;
      const spec = this.specList.find(item => String(item.id) === this.selectedSpecId);
      this.selectedGallery = spec ? (spec.gallery || "") : "";
      this.specUnit = spec ? (spec.unit || "盒") : "盒";
      this.clearImageSelection();
      this.clearMessages();
    },
    async saveSpecUnit() {
      const unit = this.specUnit.trim();
      if (!this.selectedSpecId || !unit || this.saving) return;
      this.saving = true;
      this.clearMessages();
      try {
        responseData(await FamiliarService.updateAdminCardSpecUnit(this.selectedSpecId, {unit}));
        this.successMessage = "规格单位已保存。";
        await this.loadSpecs(this.selectedSeriesId, this.selectedSpecId);
      } catch (error) {
        this.errorMessage = `保存规格单位失败：${formatErrorMessage(error)}`;
      } finally {
        this.saving = false;
      }
    },
    onImageSelected(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      if (!/^image\/(jpeg|png|gif)$/.test(file.type)) {
        this.clearImageSelection();
        this.errorMessage = "JPG、PNG または GIF 画像を選択してください。";
        return;
      }
      this.clearMessages();
      this.revokeImagePreview();
      this.selectedImage = file;
      this.imagePreview = URL.createObjectURL(file);
    },
    clearImageSelection() {
      this.revokeImagePreview();
      this.selectedImage = null;
      if (this.$refs.imageInput) this.$refs.imageInput.value = "";
    },
    async addCategory() {
      const categoryName = this.categoryName.trim();
      if (!categoryName || this.saving) return;
      this.saving = true;
      this.clearMessages();
      try {
        const created = responseData(
          await FamiliarService.createAdminCardCategory({categoryName})
        );
        this.categoryName = "";
        this.successMessage = "卡牌类型已添加。";
        await this.loadCategories(created.id);
      } catch (error) {
        this.errorMessage = `新增卡牌类型失败：${formatErrorMessage(error)}`;
      } finally {
        this.saving = false;
      }
    },
    async addSeries() {
      const seriesName = this.seriesName.trim();
      if (!this.selectedCategoryId) {
        this.errorMessage = "请先选择卡牌类型。";
        return;
      }
      if (!seriesName || this.saving) return;
      this.saving = true;
      this.clearMessages();
      try {
        const created = responseData(await FamiliarService.createAdminCardSeries({
          categoryId: Number(this.selectedCategoryId),
          seriesName
        }));
        this.seriesName = "";
        this.successMessage = "系列已添加。";
        await this.loadSeries(this.selectedCategoryId, created.id);
      } catch (error) {
        this.errorMessage = `新增系列失败：${formatErrorMessage(error)}`;
      } finally {
        this.saving = false;
      }
    },
    async addSpec() {
      const specName = this.specName.trim();
      if (!this.selectedSeriesId) {
        this.errorMessage = "请先选择产品系列。";
        return;
      }
      const unit = this.specUnit.trim();
      if (!specName || !unit || this.saving) return;
      this.saving = true;
      this.clearMessages();
      try {
        let gallery = "";
        if (this.selectedImage) {
          const uploadResponse = await FamiliarService.uploadCardShownPicture(this.selectedImage);
          gallery = responseData(uploadResponse);
        }
        const created = responseData(await FamiliarService.createAdminCardSpec({
          seriesId: Number(this.selectedSeriesId),
          specName,
          unit,
          gallery
        }));
        this.specName = "";
        this.specUnit = "盒";
        this.clearImageSelection();
        this.successMessage = "卡牌规格已上架。";
        await this.loadSpecs(this.selectedSeriesId, created.id);
      } catch (error) {
        this.errorMessage = `新增规格失败：${formatErrorMessage(error)}`;
      } finally {
        this.saving = false;
      }
    },
    goToTop() {
      this.$router.push({name: "top"});
    }
  }
};
</script>

<style scoped>
.container {
  box-sizing: border-box;
  min-height: 100vh;
  padding: 24px;
  padding-bottom: 60px;
  background: transparent;
}

.page-heading {
  display: flex;
  flex-direction: column;
  margin: 8px 4px 26px;
}

.page-title {
  margin: 0;
  color: #222;
  font-size: 30px;
  font-weight: 700;
}

.page-subtitle {
  margin: 8px 0 0;
  color: #888;
  font-size: 14px;
}

.error-message {
  border: 1px solid #f2b8b5;
  background: transparent;
  color: #a8071a;
}

.success-message {
  border: 1px solid #b7eb8f;
  background: transparent;
  color: #237804;
}

.card {
  box-sizing: border-box;
  max-width: 720px;
  margin: 0 auto 16px;
  padding: 22px;
  border-radius: 16px;
  background: transparent;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.04);
}

.card-title {
  margin: 0 0 16px;
  padding-left: 12px;
  border-left: 4px solid #07c160;
  color: #222;
  font-size: 20px;
  font-weight: 700;
}

.picker,
.input {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: 48px;
  padding: 0 14px;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  background: #fafafa;
  color: #555;
  font-size: 15px;
}

.picker:disabled,
.input:disabled {
  color: #777;
  cursor: not-allowed;
  opacity: 1;
}

.add-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 12px;
}

.unit-label {
  display: block;
  margin-top: 16px;
  color: #555;
  font-size: 14px;
  font-weight: 600;
}

.unit-row {
  margin-top: 8px;
}

.input {
  background: #fff;
}

.add-button,
.image-button,
.back-button {
  box-sizing: border-box;
  min-height: 44px;
  padding: 0 18px;
  border: 0;
  border-radius: 8px;
  font-size: 15px;
  white-space: nowrap;
}

.add-button {
  flex: 0 0 92px;
  background: #07c160;
  color: #fff;
}

.add-button:disabled,
.image-button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.loading-note {
  margin: 10px 0 0;
  color: #888;
  font-size: 13px;
}

.image-editor {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 18px;
}

.spec-preview {
  display: flex;
  flex: 0 0 120px;
  align-items: center;
  justify-content: center;
  width: 120px;
  height: 120px;
  overflow: hidden;
  border-radius: 10px;
  background: #f4f5f6;
}

.spec-preview img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.file-input {
  display: none;
}

.image-placeholder {
  color: #999;
  font-size: 14px;
}

.image-button {
  background: #e8f8f0;
  color: #12834a;
}

.image-note {
  margin: 10px 0 0;
  color: #999;
  font-size: 13px;
  line-height: 1.5;
}

.back-button {
  display: block;
  margin: 24px auto 0;
  border: 1px solid #ddd;
  background: #fff;
  color: #444;
  cursor: pointer;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  clip-path: inset(50%);
}

@media (max-width: 520px) {
  .container {
    padding: 16px;
  }

  .card {
    padding: 18px;
  }

  .page-title {
    font-size: 26px;
  }

  .add-button {
    flex-basis: 72px;
    padding: 0 10px;
  }
}
</style>
