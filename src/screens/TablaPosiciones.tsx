import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    Alert,
    RefreshControl,
} from 'react-native';
import { obtenerJugadores } from '../services/database.service';
import type { Jugador } from '../types/database';

const TablaPosiciones: React.FC = () => {
    const [jugadores, setJugadores] = useState<Jugador[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        cargarPosiciones();
    }, []);

    const cargarPosiciones = async (): Promise<void> => {
        try {
            const jugadoresData = await obtenerJugadores();
            // Ordenar por puntos de mayor a menor
            const jugadoresOrdenados = jugadoresData.sort((a, b) => b.puntos - a.puntos);
            setJugadores(jugadoresOrdenados);
        } catch {
            Alert.alert('Error', 'No se pudieron cargar las posiciones');
        }
    };

    const onRefresh = async (): Promise<void> => {
        setRefreshing(true);
        await cargarPosiciones();
        setRefreshing(false);
    };

    const renderJugador = ({ item, index }: { item: Jugador; index: number }) => {
        const posicion = index + 1;
        let medallaIcon = '';

        if (posicion === 1) {
            medallaIcon = '🥇';
        } else if (posicion === 2) {
            medallaIcon = '🥈';
        } else if (posicion === 3) {
            medallaIcon = '🥉';
        }

        return (
            <View style={[
                styles.jugadorItem,
                posicion <= 3 && styles.jugadorDestacado
            ]}>
                <View style={styles.posicionContainer}>
                    {posicion <= 3 ? (
                        <Text style={styles.medallaIcon}>{medallaIcon}</Text>
                    ) : (
                        <Text style={styles.posicionNumero}>{posicion}</Text>
                    )}
                </View>
                <View style={styles.infoJugador}>
                    <Text style={styles.nombreJugador}>{item.nombre}</Text>
                    <Text style={styles.edadJugador}>Edad: {item.edad} años</Text>
                </View>
                <View style={styles.puntosContainer}>
                    <Text style={styles.puntosNumero}>{item.puntos}</Text>
                    <Text style={styles.puntosLabel}>puntos</Text>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.headerContainer}>
                <Text style={styles.titulo}>🏆 Tabla de Posiciones</Text>
                <Text style={styles.subtitulo}>Ranking de jugadores</Text>
            </View>

            <FlatList
                data={jugadores}
                renderItem={renderJugador}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.lista}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>📊</Text>
                        <Text style={styles.textoVacio}>No hay jugadores registrados</Text>
                        <Text style={styles.textoVacioSecundario}>
                            Registra jugadores y juega partidas para ver el ranking
                        </Text>
                    </View>
                }
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    headerContainer: {
        backgroundColor: '#e91e63',
        padding: 20,
        paddingTop: 10,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    titulo: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
        marginBottom: 5,
    },
    subtitulo: {
        fontSize: 14,
        color: '#fff',
        textAlign: 'center',
        opacity: 0.9,
    },
    lista: {
        padding: 15,
    },
    jugadorItem: {
        backgroundColor: '#fff',
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        borderRadius: 12,
        marginBottom: 10,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
    },
    jugadorDestacado: {
        borderWidth: 2,
        borderColor: '#FFD700',
        elevation: 4,
    },
    posicionContainer: {
        width: 50,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    posicionNumero: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#666',
    },
    medallaIcon: {
        fontSize: 32,
    },
    infoJugador: {
        flex: 1,
    },
    nombreJugador: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 3,
    },
    edadJugador: {
        fontSize: 14,
        color: '#666',
    },
    puntosContainer: {
        alignItems: 'center',
        backgroundColor: '#e91e63',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 8,
    },
    puntosNumero: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
    },
    puntosLabel: {
        fontSize: 12,
        color: '#fff',
        opacity: 0.9,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        paddingHorizontal: 40,
    },
    emptyIcon: {
        fontSize: 64,
        marginBottom: 20,
    },
    textoVacio: {
        fontSize: 18,
        color: '#999',
        textAlign: 'center',
        marginBottom: 10,
    },
    textoVacioSecundario: {
        fontSize: 14,
        color: '#bbb',
        textAlign: 'center',
    },
});

export default TablaPosiciones;
