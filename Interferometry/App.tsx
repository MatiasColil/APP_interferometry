import { MapGuest } from './components/Map';
import { AdminView } from './components/AdminView';
import { HomeScreen } from './components/HomeScreen';
import { SelectGroupAdmin, SelectGroupGuest } from './components/SelectGroup';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HeaderBackButton } from '@react-navigation/elements';

{
  /* <ScreenStackHeaderConfig shouldUseActivityState={true} /> */
}

export type RootStackParamList = {
  Home: undefined;
  Login: undefined;
  GroupAdmin: undefined;
  'Seleccionar grupo': undefined;
  'Simulación administrador': undefined;
  Simulación: undefined;
};

const Stack = createNativeStackNavigator();

function RootStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name='Home' component={HomeScreen} options={{ freezeOnBlur: true }} />
      <Stack.Screen
        name='GroupAdmin'
        component={SelectGroupAdmin}
        options={({ navigation }) => ({
          freezeOnBlur: true,
          headerLeft: props => (
            <HeaderBackButton
              {...props}
              onPress={() => {
                navigation.replace('Home');
              }}
            />
          ),
        })}
      />
      <Stack.Screen
        name='Seleccionar grupo'
        component={SelectGroupGuest}
        options={({ navigation }) => ({
          freezeOnBlur: true,
          headerLeft: props => (
            <HeaderBackButton
              {...props}
              onPress={() => {
                navigation.replace('Home');
              }}
            />
          ),
        })}
      />
      <Stack.Screen
        name='Simulación administrador'
        component={AdminView}
        options={{ freezeOnBlur: true }}
      />
      <Stack.Screen
        name='Simulación'
        component={MapGuest}
        options={{
          freezeOnBlur: true,
        }}
      />
      {/* <Stack.Screen name='Test' component={Test} /> */}
    </Stack.Navigator>
  );
}

function App() {
  return (
    <NavigationContainer>
      <RootStack />
    </NavigationContainer>
  );
}

export default App;
