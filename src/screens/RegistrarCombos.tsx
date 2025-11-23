import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    Alert,
    Modal,
    ScrollView,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import {
    obtenerCombos,
    agregarCombo,
    eliminarCombo,
    actualizarCombo,
    obtenerBlades,
    obtenerBladesCX,
    obtenerAssistBlades,
    obtenerRachets,
    obtenerBits,
    obtenerLockChips,
    obtenerJugadoresParaCombo,
} from '../services/combo.service';
import type { ComboConDetalles, Blade, BladeCX, AssistBlade, Rachet, Bit, LockChip, Jugador } from '../types/database';

const RegistrarCombos: React.FC = () => {
    const [combos, setCombos] = useState<ComboConDetalles[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [nombre, setNombre] = useState('');
    const [comboEditando, setComboEditando] = useState<ComboConDetalles | null>(null);

    // Listas para dropdowns
    const [jugadores, setJugadores] = useState<Jugador[]>([]);
    const [blades, setBlades] = useState<Blade[]>([]);
    const [bladesCX, setBladesCX] = useState<BladeCX[]>([]);
    const [assistBlades, setAssistBlades] = useState<AssistBlade[]>([]);
    const [rachets, setRachets] = useState<Rachet[]>([]);
    const [bits, setBits] = useState<Bit[]>([]);
    const [lockChips, setLockChips] = useState<LockChip[]>([]);

    // Selecciones
    const [jugadorNombre, setJugadorNombre] = useState<string>('');
    const [jugadorId, setJugadorId] = useState<number | null>(null);
    const [bladeId, setBladeId] = useState<number | null>(null);
    const [bladeCxId, setBladeCxId] = useState<number | null>(null);
    const [assistBladeId, setAssistBladeId] = useState<number | null>(null);
    const [rachetId, setRachetId] = useState<number | null>(null);
    const [bitId, setBitId] = useState<number | null>(null);
    const [lockChipId, setLockChipId] = useState<number | null>(null);
    const [jugadoresFiltrados, setJugadoresFiltrados] = useState<Jugador[]>([]);
    const [mostrarSugerencias, setMostrarSugerencias] = useState<boolean>(false);

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async (): Promise<void> => {
        try {
            const [
                combosData,
                jugadoresData,
                bladesData,
                bladesCXData,
                assistBladesData,
                rachetsData,
                bitsData,
                lockChipsData,
            ] = await Promise.all([
                obtenerCombos(),
                obtenerJugadoresParaCombo(),
                obtenerBlades(),
                obtenerBladesCX(),
                obtenerAssistBlades(),
                obtenerRachets(),
                obtenerBits(),
                obtenerLockChips(),
            ]);

            setCombos(combosData);
            setJugadores(jugadoresData);
            setBlades(bladesData);
            setBladesCX(bladesCXData);
            setAssistBlades(assistBladesData);
            setRachets(rachetsData);
            setBits(bitsData);
            setLockChips(lockChipsData);
        } catch {
            Alert.alert('Error', 'No se pudieron cargar los datos');
        }
    };

    const abrirModal = (combo: ComboConDetalles | null = null): void => {
        if (combo) {
            setComboEditando(combo);
            setNombre(combo.nombre);
            setJugadorNombre(combo.jugador_nombre || '');
            setJugadorId(combo.jugador_id);
            setBladeId(combo.blade_id);
            setBladeCxId(combo.blade_cx_id);
            setAssistBladeId(combo.assist_blade_id);
            setRachetId(combo.rachet_id);
            setBitId(combo.bit_id);
            setLockChipId(combo.lock_chip_id);
        } else {
            setComboEditando(null);
            setNombre('');
            setJugadorNombre('');
            setJugadorId(null);
            setBladeId(null);
            setBladeCxId(null);
            setAssistBladeId(null);
            setRachetId(null);
            setBitId(null);
            setLockChipId(null);
        }
        setJugadoresFiltrados([]);
        setMostrarSugerencias(false);
        setModalVisible(true);
    };

    const filtrarJugadores = (texto: string): void => {
        setJugadorNombre(texto);
        if (texto.trim() === '') {
            setJugadoresFiltrados([]);
            setMostrarSugerencias(false);
            setJugadorId(null);
            return;
        }

        const filtrados = jugadores.filter((j) =>
            j.nombre.toLowerCase().includes(texto.toLowerCase())
        );
        setJugadoresFiltrados(filtrados);
        setMostrarSugerencias(filtrados.length > 0);
    };

    const seleccionarJugador = (jugador: Jugador): void => {
        setJugadorNombre(jugador.nombre);
        setJugadorId(jugador.id);
        setMostrarSugerencias(false);
        setJugadoresFiltrados([]);
    };

    const guardarCombo = async (): Promise<void> => {
        if (!nombre.trim()) {
            Alert.alert('Error', 'El nombre del team es obligatorio');
            return;
        }

        if (jugadorId === null) {
            Alert.alert('Error', 'Debes seleccionar un jugador');
            return;
        }

        try {
            if (comboEditando) {
                await actualizarCombo(
                    comboEditando.id,
                    nombre.trim(),
                    jugadorId,
                    bladeId,
                    bladeCxId,
                    assistBladeId,
                    rachetId,
                    bitId,
                    lockChipId
                );
            } else {
                await agregarCombo(
                    nombre.trim(),
                    jugadorId,
                    bladeId,
                    bladeCxId,
                    assistBladeId,
                    rachetId,
                    bitId,
                    lockChipId
                );
            }

            setModalVisible(false);
            cargarDatos();
        } catch {
            Alert.alert('Error', 'No se pudo guardar el combo');
        }
    };

    const confirmarEliminar = (combo: ComboConDetalles): void => {
        Alert.alert('Confirmar', `¿Está seguro de eliminar el combo "${combo.nombre}"?`, [
            { text: 'Cancelar', style: 'cancel' },
            {
                text: 'Eliminar',
                style: 'destructive',
                onPress: () => eliminarComboConfirmado(combo.id),
            },
        ]);
    };

    const eliminarComboConfirmado = async (id: number): Promise<void> => {
        try {
            await eliminarCombo(id);
            cargarDatos();
        } catch {
            Alert.alert('Error', 'No se pudo eliminar el combo');
        }
    };

    const renderCombo = ({ item }: { item: ComboConDetalles }) => (
        <View style={styles.comboItem}>
            <View style={styles.comboInfo}>
                <Text style={styles.nombreCombo}>{item.nombre}</Text>
                <Text style={styles.detalleCombo}>Jugador: {item.jugador_nombre}</Text>
                <Text style={styles.detalleCombo}>Blade: {item.blade_nombre}</Text>
                <Text style={styles.detalleCombo}>Lock Chip: {item.lock_chip_nombre}</Text>
                <Text style={styles.detalleCombo}>Blade CX: {item.blade_cx_nombre}</Text>
                <Text style={styles.detalleCombo}>Assist Blade: {item.assist_blade_nombre}</Text>
                <Text style={styles.detalleCombo}>Rachet: {item.rachet_nombre}</Text>
                <Text style={styles.detalleCombo}>Bit: {item.bit_nombre}</Text>
            </View>
            <View style={styles.botonesAccion}>
                <TouchableOpacity style={[styles.botonAccion, styles.botonEditar]} onPress={() => abrirModal(item)}>
                    <Text style={styles.textoBotonAccion}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.botonAccion, styles.botonEliminar]}
                    onPress={() => confirmarEliminar(item)}
                >
                    <Text style={styles.textoBotonAccion}>Eliminar</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <Text style={styles.titulo}>Combos Registrados</Text>

            <TouchableOpacity style={styles.botonAgregar} onPress={() => abrirModal()}>
                <Text style={styles.textoBotonAgregar}>+ Agregar Combo</Text>
            </TouchableOpacity>

            <FlatList
                data={combos}
                renderItem={renderCombo}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.lista}
                ListEmptyComponent={<Text style={styles.textoVacio}>No hay combos registrados</Text>}
            />

            <Modal animationType="slide" transparent={true} visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <ScrollView>
                            <Text style={styles.modalTitulo}>{comboEditando ? 'Editar Combo' : 'Nuevo Combo'}</Text>

                            <Text style={styles.label}>Nombre del team:</Text>
                            <TextInput style={styles.input} placeholder="Ej: Team Lagartija" value={nombre} onChangeText={setNombre} />

                            <Text style={styles.label}>Jugador:</Text>
                            <View>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Escribe el nombre del jugador..."
                                    value={jugadorNombre}
                                    onChangeText={filtrarJugadores}
                                />
                                {mostrarSugerencias && (
                                    <View style={styles.sugerenciasContainer}>
                                        {jugadoresFiltrados.map((j) => (
                                            <TouchableOpacity
                                                key={j.id}
                                                style={styles.sugerenciaItem}
                                                onPress={() => seleccionarJugador(j)}
                                            >
                                                <Text style={styles.sugerenciaTexto}>{j.nombre}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                )}
                            </View>

                            <Text style={styles.label}>Blade:</Text>
                            <View style={styles.pickerContainer}>
                                <Picker selectedValue={bladeId} onValueChange={(value) => setBladeId(value as number | null)}>
                                    <Picker.Item label="No seleccionado" value={null} />
                                    {blades.map((b) => (
                                        <Picker.Item key={b.id} label={b.nombre} value={b.id} />
                                    ))}
                                </Picker>
                            </View>

                            <Text style={styles.label}>Lock Chip:</Text>
                            <View style={styles.pickerContainer}>
                                <Picker selectedValue={lockChipId} onValueChange={(value) => setLockChipId(value as number | null)}>
                                    <Picker.Item label="No seleccionado" value={null} />
                                    {lockChips.map((lc) => (
                                        <Picker.Item key={lc.id} label={lc.nombre} value={lc.id} />
                                    ))}
                                </Picker>
                            </View>

                            <Text style={styles.label}>Blade CX:</Text>
                            <View style={styles.pickerContainer}>
                                <Picker selectedValue={bladeCxId} onValueChange={(value) => setBladeCxId(value as number | null)}>
                                    <Picker.Item label="No seleccionado" value={null} />
                                    {bladesCX.map((bc) => (
                                        <Picker.Item key={bc.id} label={bc.nombre} value={bc.id} />
                                    ))}
                                </Picker>
                            </View>

                            <Text style={styles.label}>Assist Blade:</Text>
                            <View style={styles.pickerContainer}>
                                <Picker selectedValue={assistBladeId} onValueChange={(value) => setAssistBladeId(value as number | null)}>
                                    <Picker.Item label="No seleccionado" value={null} />
                                    {assistBlades.map((ab) => (
                                        <Picker.Item key={ab.id} label={ab.nombre} value={ab.id} />
                                    ))}
                                </Picker>
                            </View>

                            <Text style={styles.label}>Rachet:</Text>
                            <View style={styles.pickerContainer}>
                                <Picker selectedValue={rachetId} onValueChange={(value) => setRachetId(value as number | null)}>
                                    <Picker.Item label="No seleccionado" value={null} />
                                    {rachets.map((r) => (
                                        <Picker.Item key={r.id} label={r.nombre} value={r.id} />
                                    ))}
                                </Picker>
                            </View>

                            <Text style={styles.label}>Bit:</Text>
                            <View style={styles.pickerContainer}>
                                <Picker selectedValue={bitId} onValueChange={(value) => setBitId(value as number | null)}>
                                    <Picker.Item label="No seleccionado" value={null} />
                                    {bits.map((b) => (
                                        <Picker.Item key={b.id} label={b.nombre} value={b.id} />
                                    ))}
                                </Picker>
                            </View>


                            <View style={styles.botonesModal}>
                                <TouchableOpacity style={[styles.botonModal, styles.botonCancelar]} onPress={() => setModalVisible(false)}>
                                    <Text style={styles.textoBotonModal}>Cancelar</Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={[styles.botonModal, styles.botonGuardar]} onPress={guardarCombo}>
                                    <Text style={styles.textoBotonModal}>Guardar</Text>
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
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
    comboItem: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 8,
        marginBottom: 10,
        elevation: 2,
    },
    comboInfo: {
        marginBottom: 10,
    },
    nombreCombo: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 5,
    },
    detalleCombo: {
        fontSize: 14,
        color: '#666',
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
    sugerenciasContainer: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 5,
        maxHeight: 150,
        marginTop: -10,
        marginBottom: 15,
    },
    sugerenciaItem: {
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    sugerenciaTexto: {
        fontSize: 16,
        color: '#333',
    },
});

export default RegistrarCombos;
