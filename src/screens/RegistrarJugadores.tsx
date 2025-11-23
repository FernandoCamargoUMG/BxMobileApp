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
} from 'react-native';
import { obtenerJugadores, agregarJugador, eliminarJugador, actualizarJugador } from '../services/database.service';
import { Jugador } from '../types/database';

const RegistrarJugadores: React.FC = () => {
  const [jugadores, setJugadores] = useState<Jugador[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [nombre, setNombre] = useState('');
  const [edad, setEdad] = useState('');
  const [jugadorEditando, setJugadorEditando] = useState<Jugador | null>(null);

  useEffect(() => {
    cargarJugadores();
  }, []);

  const cargarJugadores = async (): Promise<void> => {
    try {
      const data = await obtenerJugadores();
      setJugadores(data);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar los jugadores');
    }
  };

  const abrirModal = (jugador: Jugador | null = null): void => {
    if (jugador) {
      setJugadorEditando(jugador);
      setNombre(jugador.nombre);
      setEdad(jugador.edad.toString());
    } else {
      setJugadorEditando(null);
      setNombre('');
      setEdad('');
    }
    setModalVisible(true);
  };

  const guardarJugador = async (): Promise<void> => {
    if (!nombre.trim()) {
      Alert.alert('Error', 'El nombre es obligatorio');
      return;
    }

    const edadNum = parseInt(edad);
    if (!edad || isNaN(edadNum) || edadNum < 1) {
      Alert.alert('Error', 'La edad debe ser un número válido');
      return;
    }

    try {
      if (jugadorEditando) {
        await actualizarJugador(
          jugadorEditando.id,
          nombre.trim(),
          edadNum,
          jugadorEditando.puntos
        );
      } else {
        await agregarJugador(nombre.trim(), edadNum, 0);
      }
      
      setModalVisible(false);
      setNombre('');
      setEdad('');
      setJugadorEditando(null);
      cargarJugadores();
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el jugador');
    }
  };

  const confirmarEliminar = (jugador: Jugador): void => {
    Alert.alert(
      'Confirmar',
      `¿Está seguro de eliminar a ${jugador.nombre}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => eliminarJugadorConfirmado(jugador.id),
        },
      ]
    );
  };

  const eliminarJugadorConfirmado = async (id: number): Promise<void> => {
    try {
      await eliminarJugador(id);
      cargarJugadores();
    } catch (error) {
      Alert.alert('Error', 'No se pudo eliminar el jugador');
    }
  };

  const renderJugador = ({ item }: { item: Jugador }) => (
    <View style={styles.jugadorItem}>
      <View style={styles.jugadorInfo}>
        <Text style={styles.nombreJugador}>{item.nombre}</Text>
        <Text style={styles.detalleJugador}>Edad: {item.edad} años</Text>
        <Text style={styles.detalleJugador}>Puntos: {item.puntos}</Text>
      </View>
      <View style={styles.botonesAccion}>
        <TouchableOpacity
          style={[styles.botonAccion, styles.botonEditar]}
          onPress={() => abrirModal(item)}
        >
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
      <Text style={styles.titulo}>Jugadores Registrados</Text>
      
      <TouchableOpacity
        style={styles.botonAgregar}
        onPress={() => abrirModal()}
      >
        <Text style={styles.textoBotonAgregar}>+ Agregar Jugador</Text>
      </TouchableOpacity>

      <FlatList
        data={jugadores}
        renderItem={renderJugador}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={
          <Text style={styles.textoVacio}>No hay jugadores registrados</Text>
        }
      />

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitulo}>
              {jugadorEditando ? 'Editar Jugador' : 'Nuevo Jugador'}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Nombre"
              value={nombre}
              onChangeText={setNombre}
            />

            <TextInput
              style={styles.input}
              placeholder="Edad"
              value={edad}
              onChangeText={setEdad}
              keyboardType="numeric"
            />

            <View style={styles.botonesModal}>
              <TouchableOpacity
                style={[styles.botonModal, styles.botonCancelar]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.textoBotonModal}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.botonModal, styles.botonGuardar]}
                onPress={guardarJugador}
              >
                <Text style={styles.textoBotonModal}>Guardar</Text>
              </TouchableOpacity>
            </View>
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
  jugadorItem: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  jugadorInfo: {
    marginBottom: 10,
  },
  nombreJugador: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  detalleJugador: {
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
    width: '80%',
  },
  modalTitulo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
  },
  botonesModal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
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
});

export default RegistrarJugadores;
