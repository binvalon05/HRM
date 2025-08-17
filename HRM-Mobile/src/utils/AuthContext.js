import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { AuthUtils } from './auth';

// Initial state
const initialState = {
  isLoading: true,
  isLoggedIn: false,
  user: null,
  token: null,
};

// Actions
const ActionTypes = {
  RESTORE_TOKEN: 'RESTORE_TOKEN',
  SIGN_IN: 'SIGN_IN',
  SIGN_OUT: 'SIGN_OUT',
  SET_LOADING: 'SET_LOADING',
};

// Reducer
function authReducer(prevState, action) {
  switch (action.type) {
    case ActionTypes.RESTORE_TOKEN:
      return {
        ...prevState,
        token: action.token,
        user: action.user,
        isLoggedIn: !!action.token,
        isLoading: false,
      };
    case ActionTypes.SIGN_IN:
      return {
        ...prevState,
        isLoggedIn: true,
        token: action.token,
        user: action.user,
        isLoading: false,
      };
    case ActionTypes.SIGN_OUT:
      return {
        ...prevState,
        isLoggedIn: false,
        token: null,
        user: null,
        isLoading: false,
      };
    case ActionTypes.SET_LOADING:
      return {
        ...prevState,
        isLoading: action.isLoading,
      };
    default:
      return prevState;
  }
}

// Create context
const AuthContext = createContext();

// Provider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    // Khôi phục token khi app khởi động
    const restoreToken = async () => {
      try {
        const token = await AuthUtils.getToken();
        const userData = await AuthUtils.getUserData();
        
        dispatch({
          type: ActionTypes.RESTORE_TOKEN,
          token: token,
          user: userData,
        });
      } catch (error) {
        console.error('Error restoring token:', error);
        dispatch({
          type: ActionTypes.RESTORE_TOKEN,
          token: null,
          user: null,
        });
      }
    };

    restoreToken();
  }, []);

  const authContext = {
    ...state,
    signIn: async (token, userData) => {
      try {
        await AuthUtils.saveUserData(token, userData);
        dispatch({
          type: ActionTypes.SIGN_IN,
          token: token,
          user: userData,
        });
      } catch (error) {
        console.error('Error signing in:', error);
        throw error;
      }
    },
    signOut: async () => {
      try {
        await AuthUtils.clearAuthData();
        dispatch({ type: ActionTypes.SIGN_OUT });
      } catch (error) {
        console.error('Error signing out:', error);
      }
    },
    setLoading: (isLoading) => {
      dispatch({
        type: ActionTypes.SET_LOADING,
        isLoading: isLoading,
      });
    }
  };

  return (
    <AuthContext.Provider value={authContext}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook để sử dụng context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
