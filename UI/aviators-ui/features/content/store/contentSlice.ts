// app/lib/redux/contentSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import {
  Article,
  Category,
  contentApi,
  toArticleModel,
} from "@/features/content";
import { AxiosError } from "axios";
import { ArticleRequestDTO } from "../types/content.types";

interface ContentState {
  articles: Article[];
  categories: Category[];
  selectedCategoryId: string | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  articlesLoading: boolean;
  error: string | null;
}

const initialState: ContentState = {
  articles: [],
  categories: [],
  selectedCategoryId: null,
  status: "idle",
  articlesLoading: false,
  error: null,
};

// 1. Initial Page Load: Preload published articles & all categories
export const fetchInitialData = createAsyncThunk(
  "content/fetchInitialData",
  async (_, { rejectWithValue }) => {
    try {
      return await contentApi.loadInitialContent();
    } catch (err: unknown) {
      return rejectWithValue(
        (err as AxiosError).response?.data || "Failed to load feed",
      );
    }
  },
);

// 2. Fetch articles by selected category
export const fetchArticlesByCategory = createAsyncThunk(
  "content/fetchArticlesByCategory",
  async (categoryId: string | null, { rejectWithValue }) => {
    try {
      return await contentApi.loadArticleByCategory(categoryId);
    } catch (err: unknown) {
      return rejectWithValue(
        (err as AxiosError).response?.data ||
          "Failed to load category articles",
      );
    }
  },
);

export const createArticle = createAsyncThunk(
  "content/articles",
  async (article: ArticleRequestDTO, { rejectWithValue }) => {
    try {
      return await contentApi.createArticle(article);
    } catch (err) {
      return rejectWithValue(
        (err as AxiosError).response?.data || "Failed to create article",
      );
    }
  },
);

export const getArticleById = createAsyncThunk(
  "content/articleById",
  async (articleId: string, { rejectWithValue }) => {
    try {
      return await contentApi.getArticleById(articleId);
    } catch (err: unknown) {
      return rejectWithValue(
        (err as AxiosError).response?.data || "Failed to article with this ID.",
      );
    }
  },
);

const contentSlice = createSlice({
  name: "content",
  initialState,
  reducers: {
    setSelectedCategory: (state, action: PayloadAction<string | null>) => {
      state.selectedCategoryId = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Initial Load
      .addCase(fetchInitialData.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchInitialData.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.articles = action.payload.articles;
        state.categories = action.payload.categories;
        state.error = null;
      })
      .addCase(fetchInitialData.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })

      // Fetch By Category
      .addCase(fetchArticlesByCategory.pending, (state) => {
        state.articlesLoading = true;
      })
      .addCase(fetchArticlesByCategory.fulfilled, (state, action) => {
        state.articlesLoading = false;
        state.articles = action.payload.articles;
        state.selectedCategoryId = action.payload.categoryId;
      })
      .addCase(fetchArticlesByCategory.rejected, (state, action) => {
        state.articlesLoading = false;
        state.error = action.payload as string;
      })

      //Fetch Article By Id
      .addCase(getArticleById.pending, (state) => {
        state.articlesLoading = true;
      })
      .addCase(getArticleById.fulfilled, (state, action) => {
        state.articlesLoading = false;
        const index = state.articles.findIndex(
          (article) => article.id === action.payload.id,
        );
        if (index === -1) {
          // console.log("content Slice async thunk:", toArticleModel(action.payload));
          state.articles.push(toArticleModel(action.payload));
        } else {
          state.articles[index] = toArticleModel(action.payload);
        }
      })
      .addCase(getArticleById.rejected, (state, action) => {
        state.articlesLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setSelectedCategory } = contentSlice.actions;
export default contentSlice.reducer;
