import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { persistReducer, persistStore } from 'redux-persist';
// import storyReducer from './slices/storySlice';
import userReducer from './features/user/userSlice';

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  // whitelist: ['user', "token"],
  blacklist: ["user"], 
};

const rootReducer = combineReducers({
  user: userReducer,
//   stories: storyReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export const persistor = persistStore(store);
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
