import React from 'react';
import {StatusBar} from 'react-native';
import {Provider} from 'react-redux';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {NavigationContainer} from '@react-navigation/native';

import {store} from '@/store';
import {AppNavigator} from '@/navigation/AppNavigator';
import {ThemeProvider} from '@/components/ThemeProvider';
import {AuthProvider} from '@/contexts/AuthContext';
import {SocketProvider} from '@/contexts/SocketContext';

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AuthProvider>
            <SocketProvider>
              <NavigationContainer>
                <StatusBar barStyle="light-content" backgroundColor="#4A90E2" />
                <AppNavigator />
              </NavigationContainer>
            </SocketProvider>
          </AuthProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </Provider>
  );
};

export default App;