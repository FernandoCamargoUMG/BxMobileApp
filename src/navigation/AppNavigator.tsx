import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MenuPrincipal from '../screens/MenuPrincipal';
import RegistrarJugadores from '../screens/RegistrarJugadores';
import RegistrarCombos from '../screens/RegistrarCombos';
import RegistrarPartidas from '../screens/RegistrarPartidas';
import TablaPosiciones from '../screens/TablaPosiciones';

export type RootStackParamList = {
    Menu: undefined;
    RegistrarJugadores: undefined;
    RegistrarCombos: undefined;
    RegistrarPartidas: undefined;
    TablaPosiciones: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
    return (
        <NavigationContainer>
            <Stack.Navigator
                initialRouteName="Menu"
                screenOptions={{
                    headerStyle: {
                        backgroundColor: '#e91e63',
                    },
                    headerTintColor: '#fff',
                    headerTitleStyle: {
                        fontWeight: 'bold',
                    },
                }}
            >
                <Stack.Screen
                    name="Menu"
                    component={MenuPrincipal}
                    options={{ title: 'Beyblade X Manager' }}
                />
                <Stack.Screen
                    name="RegistrarJugadores"
                    component={RegistrarJugadores}
                    options={{ title: 'Registrar Jugadores' }}
                />
                <Stack.Screen
                    name="RegistrarCombos"
                    component={RegistrarCombos}
                    options={{ title: 'Registrar Teams' }}
                />
                <Stack.Screen
                    name="RegistrarPartidas"
                    component={RegistrarPartidas}
                    options={{ title: 'Registrar Partidas' }}
                />
                <Stack.Screen
                    name="TablaPosiciones"
                    component={TablaPosiciones}
                    options={{ title: 'Tabla de Posiciones' }}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
};
