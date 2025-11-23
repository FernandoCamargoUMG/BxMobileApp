import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    Alert,
    Modal,
    ScrollView,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import {
    obtenerPartidas,
    agregarPartida,
    eliminarPartida,
    registrarResultado,
    obtenerJugadoresParaPartida,
} from '../services/partida.service';
import type { PartidaConDetalles, Jugador } from '../types/database';

const RegistrarPartidas: React.FC = () => {
    const [partidas, setPartidas] = useState<PartidaConDetalles[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [modalResultadoVisible, setModalResultadoVisible] = useState(false);
    const [partidaSeleccionada, setPartidaSeleccionada] = useState<PartidaConDetalles | null>(null);

    // Listas para dropdowns
    const [jugadores, setJugadores] = useState<Jugador[]>([]);

    // Selecciones y datos
    const [jugador1Id, setJugador1Id] = useState<number | null>(null);
    const [jugador2Id, setJugador2Id] = useState<number | null>(null);

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async (): Promise<void> => {
        try {
            const [partidasData, jugadoresData] = await Promise.all([
                obtenerPartidas(),
                obtenerJugadoresParaPartida(),
            ]);

            setPartidas(partidasData);
            setJugadores(jugadoresData);
        } catch {
            Alert.alert('Error', 'No se pudieron cargar los datos');
        }
    };

    const obtenerFechaActual = (): string => {
        const ahora = new Date();
        // Ajustar a zona horaria de Guatemala (UTC-6)
        const guatemalaOffset = -6 * 60; // minutos
        const localOffset = ahora.getTimezoneOffset(); // minutos
        const diffMinutes = guatemalaOffset - localOffset;
        const guatemalaTime = new Date(ahora.getTime() + diffMinutes * 60000);
        
        const year = guatemalaTime.getFullYear();
        const month = String(guatemalaTime.getMonth() + 1).padStart(2, '0');
        const day = String(guatemalaTime.getDate()).padStart(2, '0');
        const hours = String(guatemalaTime.getHours()).padStart(2, '0');
        const minutes = String(guatemalaTime.getMinutes()).padStart(2, '0');
        const seconds = String(guatemalaTime.getSeconds()).padStart(2, '0');
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    };

    const abrirModal = (): void => {
        setJugador1Id(jugadores[0]?.id || null);
        setJugador2Id(jugadores[1]?.id || null);
        setModalVisible(true);
    };

    const crearPartida = async (): Promise<void> => {
        if (jugador1Id === null || jugador2Id === null) {
            Alert.alert('Error', 'Debes seleccionar ambos jugadores');
            return;
        }

        if (jugador1Id === jugador2Id) {
            Alert.alert('Error', 'Los jugadores deben ser diferentes');
            return;
        }

        try {
            await agregarPartida(obtenerFechaActual(), jugador1Id, jugador2Id);
            setModalVisible(false);
            cargarDatos();
            Alert.alert('Éxito', 'Partida creada. Ahora registra el resultado.');
        } catch {
            Alert.alert('Error', 'No se pudo crear la partida');
        }
    };

    const abrirModalResultado = (partida: PartidaConDetalles): void => {
        if (partida.jugador1_puntos !== null && partida.jugador2_puntos !== null) {
            Alert.alert('Aviso', 'Esta partida ya tiene resultado registrado');
            return;
        }
        setPartidaSeleccionada(partida);
        setModalResultadoVisible(true);
    };

    const guardarResultado = async (resultado: 'victoria_j1' | 'victoria_j2' | 'empate'): Promise<void> => {
        if (!partidaSeleccionada) return;

        try {
            await registrarResultado(partidaSeleccionada.id, resultado);
            setModalResultadoVisible(false);
            setPartidaSeleccionada(null);
            cargarDatos();
            Alert.alert('Éxito', 'Resultado registrado y puntos actualizados');
        } catch {
            Alert.alert('Error', 'No se pudo registrar el resultado');
        }
    };

    const confirmarEliminar = (partida: PartidaConDetalles): void => {
        Alert.alert(
            'Confirmar',
            `¿Está seguro de eliminar la partida entre ${partida.jugador1_nombre} y ${partida.jugador2_nombre}?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: () => eliminarPartidaConfirmado(partida.id),
                },
            ]
        );
    };

    const eliminarPartidaConfirmado = async (id: number): Promise<void> => {
        try {
            await eliminarPartida(id);
            cargarDatos();
        } catch {
            Alert.alert('Error', 'No se pudo eliminar la partida');
        }
    };

    const formatearFecha = (fechaISO: string): string => {
        // La fecha ya viene en hora de Guatemala, solo formatearla
        const [datePart, timePart] = fechaISO.split(' ');
        const [year, month, day] = datePart.split('-');
        const [hours, minutes] = timePart.split(':');
        return `${day}/${month}/${year} ${hours}:${minutes}`;
    };

    const renderPartida = ({ item }: { item: PartidaConDetalles }) => {
        const tienePuntos = item.jugador1_puntos !== null && item.jugador2_puntos !== null;
        
        let ganador = '';
        if (tienePuntos) {
            ganador =
                item.jugador1_puntos! > item.jugador2_puntos!
                    ? item.jugador1_nombre || 'Jugador 1'
                    : item.jugador2_puntos! > item.jugador1_puntos!
                    ? item.jugador2_nombre || 'Jugador 2'
                    : 'Empate';
        }

        return (
            <View style={styles.partidaItem}>
                <View style={styles.partidaInfo}>
                    <Text style={styles.fechaPartida}>{formatearFecha(item.fecha)}</Text>
                    <View style={styles.resultadoContainer}>
                        <View style={styles.jugadorContainer}>
                            <Text style={styles.nombreJugador}>{item.jugador1_nombre}</Text>
                            {tienePuntos ? (
                                <Text style={styles.puntosJugador}>{item.jugador1_puntos} pts</Text>
                            ) : (
                                <Text style={styles.pendienteTexto}>Pendiente</Text>
                            )}
                        </View>
                        <Text style={styles.vs}>VS</Text>
                        <View style={styles.jugadorContainer}>
                            <Text style={styles.nombreJugador}>{item.jugador2_nombre}</Text>
                            {tienePuntos ? (
                                <Text style={styles.puntosJugador}>{item.jugador2_puntos} pts</Text>
                            ) : (
                                <Text style={styles.pendienteTexto}>Pendiente</Text>
                            )}
                        </View>
                    </View>
                    {tienePuntos && (
                        <Text style={styles.ganadorTexto}>
                            Ganador: <Text style={styles.ganadorNombre}>{ganador}</Text>
                        </Text>
                    )}
                </View>
                <View style={styles.botonesAccion}>
                    {!tienePuntos && (
                        <TouchableOpacity
                            style={[styles.botonAccion, styles.botonResultado]}
                            onPress={() => abrirModalResultado(item)}
                        >
                            <Text style={styles.textoBotonAccion}>Registrar Resultado</Text>
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity
                        style={[styles.botonAccion, styles.botonEliminar]}
                        onPress={() => confirmarEliminar(item)}
                    >
                        <Text style={styles.textoBotonAccion}>Eliminar</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <Text style={styles.titulo}>Partidas Registradas</Text>

            <TouchableOpacity style={styles.botonAgregar} onPress={() => abrirModal()}>
                <Text style={styles.textoBotonAgregar}>+ Registrar Partida</Text>
            </TouchableOpacity>

            <FlatList
                data={partidas}
                renderItem={renderPartida}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.lista}
                ListEmptyComponent={<Text style={styles.textoVacio}>No hay partidas registradas</Text>}
            />

            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <ScrollView>
                            <Text style={styles.modalTitulo}>Nueva Partida</Text>

                            <Text style={styles.label}>Jugador 1:</Text>
                            <View style={styles.pickerContainer}>
                                <Picker
                                    selectedValue={jugador1Id}
                                    onValueChange={(value) => setJugador1Id(value as number | null)}
                                >
                                    <Picker.Item label="Selecciona jugador 1" value={null} />
                                    {jugadores.map((j) => (
                                        <Picker.Item key={j.id} label={j.nombre} value={j.id} />
                                    ))}
                                </Picker>
                            </View>

                            <Text style={styles.label}>Jugador 2:</Text>
                            <View style={styles.pickerContainer}>
                                <Picker
                                    selectedValue={jugador2Id}
                                    onValueChange={(value) => setJugador2Id(value as number | null)}
                                >
                                    <Picker.Item label="Selecciona jugador 2" value={null} />
                                    {jugadores.map((j) => (
                                        <Picker.Item key={j.id} label={j.nombre} value={j.id} />
                                    ))}
                                </Picker>
                            </View>

                            <Text style={styles.infoTexto}>
                                La partida se creará sin resultado. Podrás registrarlo después.
                            </Text>

                            <View style={styles.botonesModal}>
                                <TouchableOpacity
                                    style={[styles.botonModal, styles.botonCancelar]}
                                    onPress={() => setModalVisible(false)}
                                >
                                    <Text style={styles.textoBotonModal}>Cancelar</Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={[styles.botonModal, styles.botonGuardar]} onPress={crearPartida}>
                                    <Text style={styles.textoBotonModal}>Crear</Text>
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            <Modal
                animationType="slide"
                transparent={true}
                visible={modalResultadoVisible}
                onRequestClose={() => setModalResultadoVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitulo}>Registrar Resultado</Text>

                        {partidaSeleccionada && (
                            <>
                                <View style={styles.infoPartidaContainer}>
                                    <Text style={styles.infoPartidaTexto}>
                                        {partidaSeleccionada.jugador1_nombre} VS {partidaSeleccionada.jugador2_nombre}
                                    </Text>
                                </View>

                                <Text style={styles.instruccionesTexto}>
                                    Victoria = 3 puntos | Derrota = 1 punto | Empate = 1 punto
                                </Text>

                                <TouchableOpacity
                                    style={[styles.botonResultadoModal, styles.botonVictoria]}
                                    onPress={() => guardarResultado('victoria_j1')}
                                >
                                    <Text style={styles.textoBotonResultado}>
                                        Ganó {partidaSeleccionada.jugador1_nombre}
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.botonResultadoModal, styles.botonVictoria]}
                                    onPress={() => guardarResultado('victoria_j2')}
                                >
                                    <Text style={styles.textoBotonResultado}>
                                        Ganó {partidaSeleccionada.jugador2_nombre}
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.botonResultadoModal, styles.botonEmpate]}
                                    onPress={() => guardarResultado('empate')}
                                >
                                    <Text style={styles.textoBotonResultado}>Empate</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.botonResultadoModal, styles.botonCancelarResultado]}
                                    onPress={() => setModalResultadoVisible(false)}
                                >
                                    <Text style={styles.textoBotonResultado}>Cancelar</Text>
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        padding: 20,
    },
    titulo: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 20,
    },
    botonAgregar: {
        backgroundColor: '#4caf50',
        padding: 15,
        borderRadius: 8,
        marginBottom: 20,
    },
    textoBotonAgregar: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    lista: {
        paddingBottom: 20,
    },
    partidaItem: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 8,
        marginBottom: 10,
        elevation: 2,
    },
    partidaInfo: {
        marginBottom: 10,
    },
    fechaPartida: {
        fontSize: 12,
        color: '#999',
        marginBottom: 10,
    },
    resultadoContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        marginBottom: 10,
    },
    jugadorContainer: {
        alignItems: 'center',
        flex: 1,
    },
    nombreJugador: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 5,
    },
    puntosJugador: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#e91e63',
    },
    vs: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#999',
        marginHorizontal: 10,
    },
    ganadorTexto: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
    },
    ganadorNombre: {
        fontWeight: 'bold',
        color: '#4caf50',
    },
    botonesAccion: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    botonAccion: {
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 5,
        marginLeft: 10,
    },
    botonEditar: {
        backgroundColor: '#2196f3',
    },
    botonEliminar: {
        backgroundColor: '#f44336',
    },
    textoBotonAccion: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    textoVacio: {
        textAlign: 'center',
        color: '#999',
        fontSize: 16,
        marginTop: 50,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 20,
        width: '90%',
        maxHeight: '90%',
    },
    modalTitulo: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 20,
        textAlign: 'center',
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginTop: 10,
        marginBottom: 5,
    },
    fechaTexto: {
        fontSize: 16,
        color: '#666',
        marginBottom: 15,
        padding: 12,
        backgroundColor: '#f5f5f5',
        borderRadius: 5,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 5,
        padding: 12,
        marginBottom: 15,
        fontSize: 16,
    },
    pickerContainer: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 5,
        marginBottom: 15,
    },
    botonesModal: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
    },
    botonModal: {
        flex: 1,
        padding: 12,
        borderRadius: 5,
        marginHorizontal: 5,
    },
    botonCancelar: {
        backgroundColor: '#999',
    },
    botonGuardar: {
        backgroundColor: '#4caf50',
    },
    textoBotonModal: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    pendienteTexto: {
        fontSize: 14,
        fontStyle: 'italic',
        color: '#ff9800',
    },
    botonResultado: {
        backgroundColor: '#ff9800',
    },
    infoTexto: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginTop: 15,
        marginBottom: 10,
        fontStyle: 'italic',
    },
    infoPartidaContainer: {
        backgroundColor: '#f5f5f5',
        padding: 15,
        borderRadius: 8,
        marginBottom: 20,
    },
    infoPartidaTexto: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        textAlign: 'center',
    },
    instruccionesTexto: {
        fontSize: 12,
        color: '#666',
        textAlign: 'center',
        marginBottom: 20,
    },
    botonResultadoModal: {
        padding: 15,
        borderRadius: 8,
        marginBottom: 10,
    },
    botonVictoria: {
        backgroundColor: '#4caf50',
    },
    botonEmpate: {
        backgroundColor: '#ff9800',
    },
    botonCancelarResultado: {
        backgroundColor: '#999',
        marginTop: 10,
    },
    textoBotonResultado: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
    },
});

export default RegistrarPartidas;
