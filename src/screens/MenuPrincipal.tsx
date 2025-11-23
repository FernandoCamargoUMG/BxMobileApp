import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
    Menu: undefined;
    RegistrarJugadores: undefined;
    RegistrarCombos: undefined;
    RegistrarPartidas: undefined;
    TablaPosiciones: undefined;
};

type MenuPrincipalProps = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'Menu'>;
};

const MenuPrincipal: React.FC<MenuPrincipalProps> = ({ navigation }) => {
    return (
        <View style={styles.container}>
            <Text style={styles.titulo}>Beyblade X Manager</Text>

            <TouchableOpacity
                style={styles.boton}
                onPress={() => navigation.navigate('RegistrarJugadores')}
            >
                <Text style={styles.textoBoton}>Registrar Jugadores</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.boton}
                onPress={() => navigation.navigate('RegistrarCombos')}
            >
                <Text style={styles.textoBoton}>Registrar Teams</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.boton}
                onPress={() => navigation.navigate('RegistrarPartidas')}
            >
                <Text style={styles.textoBoton}>Registrar Partidas</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.boton}
                onPress={() => navigation.navigate('TablaPosiciones')}
            >
                <Text style={styles.textoBoton}>🏆 Tabla de Posiciones</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        padding: 20,
        justifyContent: 'center',
    },
    titulo: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#e91e63',
        textAlign: 'center',
        marginBottom: 50,
    },
    boton: {
        backgroundColor: '#e91e63',
        padding: 20,
        borderRadius: 10,
        marginBottom: 15,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    botonDeshabilitado: {
        backgroundColor: '#ccc',
    },
    textoBoton: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
    },
});

export default MenuPrincipal;
