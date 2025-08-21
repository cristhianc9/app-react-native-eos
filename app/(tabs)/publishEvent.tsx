import { generateClient } from 'aws-amplify/api';
import { useNavigation } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Button, FlatList, Modal, StyleSheet, Text, View } from 'react-native';
import '../../amplify-config'; // Importa la configuración de Amplify
import { POKEAPI_BASE_URL } from '../../constants/Api';

interface Movement {
    id: string;
    name: string; // Nombre del movimiento
    type: string; // Tipo del movimiento (ej. "normal", "fire")
    accuracy: number | null; // Precisión del movimiento, puede ser null
    power: number | null; // Poder del movimiento, puede ser null
    pp: number | null; // Puntos de poder, puede ser null
    // Otros campos que puedan ser relevantes de la API de detalles
}

const client = generateClient();

export default function PublishEventScreen() {
    const navigation = useNavigation();
    const [movements, setMovements] = useState<Movement[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [modalMessage, setModalMessage] = useState('');
    const [modalIsSuccess, setModalIsSuccess] = useState(true);

    const fetchMovements = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`${POKEAPI_BASE_URL}move`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();

            const detailedMovementsPromises = data.results.map(async (move: any) => {
                const moveDetailResponse = await fetch(move.url);
                if (!moveDetailResponse.ok) {
                    throw new Error(`HTTP error! status: ${moveDetailResponse.status} for ${move.url}`);
                }
                const moveDetail = await moveDetailResponse.json();

                return {
                    id: moveDetail.id.toString(),
                    name: moveDetail.name,
                    type: moveDetail.type.name,
                    accuracy: moveDetail.accuracy,
                    power: moveDetail.power,
                    pp: moveDetail.pp,
                };
            });

            const detailedMovements = await Promise.all(detailedMovementsPromises);
            setMovements(detailedMovements);
            console.log('Movimientos cargados:', detailedMovements);
        } catch (error: any) {
            setError(error.message);
            Alert.alert('Error', `An error occurred: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const publishMovement = async (movement: Movement) => {
        try {
            console.log('Simulando publicación de mutación GraphQL para:', movement.name);
            // Simular una llamada asíncrona exitosa
            await new Promise(resolve => setTimeout(resolve, 1000)); // Simula 1 segundo de latencia

            setModalMessage(`Evento "${movement.name}" publicado con éxito (simulado).`);
            setModalIsSuccess(true);
            setModalVisible(true);
        } catch (error: any) {
            // En una simulación, este bloque catch podría no ser alcanzado si no hay errores reales.
            // Sin embargo, lo mantenemos para consistencia y posibles simulaciones de error futuras.
            console.error('Error simulado al publicar mutación GraphQL:', error);
            setModalMessage(`Error simulado al publicar evento "${movement.name}": ${error.message}`);
            setModalIsSuccess(false);
            setModalVisible(true);
        }
    };

    useEffect(() => {
        fetchMovements();

        // Simulación de suscripción a nuevos movimientos publicados
        console.log('Simulando suscripción a eventos.');
        const simulatedSubscription = {
            unsubscribe: () => {
                console.log('Suscripción simulada desuscrita.');
            }
        };

        // Puedes añadir aquí una lógica para simular la recepción de un evento
        // Por ejemplo, después de un tiempo, simular que un nuevo movimiento es "publicado"
        // y actualizar el estado de `movements`.
        // Esto es solo un ejemplo, la lógica real dependerá de cómo quieras simular la suscripción.
        const simulationInterval = setInterval(() => {
            const simulatedMovement = {
                id: `simulated-${Date.now()}`,
                name: `Movimiento Simulado ${Math.floor(Math.random() * 100)}`,
                type: 'simulado',
                accuracy: 100,
                power: 50,
                pp: 10,
            };
            console.log('Simulando recepción de nuevo movimiento:', simulatedMovement);
            setMovements((prevMovements) => {
                if (!prevMovements.some(m => m.id === simulatedMovement.id)) {
                    return [simulatedMovement, ...prevMovements];
                }
                return prevMovements;
            });
        }, 5000); // Simula un nuevo evento cada 5 segundos

        return () => {
            clearInterval(simulationInterval);
            simulatedSubscription.unsubscribe();
        };
    }, []);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Publicar Evento</Text>
            <Button title="Cargar Movimientos" onPress={fetchMovements} />
            {loading && <ActivityIndicator size="large" />}
            {error && <Text style={styles.error}>Error: {error}</Text>}
            {!loading && !error && (
                <FlatList
                    data={movements}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <View style={styles.movementItem}>
                            <Text>Nombre: {item.name}</Text>
                            <Text>Tipo: {item.type}</Text>
                            <Text>Precisión: {item.accuracy !== null ? item.accuracy : 'N/A'}</Text>
                            <Text>Poder: {item.power !== null ? item.power : 'N/A'}</Text>
                            <Text>PP: {item.pp !== null ? item.pp : 'N/A'}</Text>
                            <Button title="Publicar Evento" onPress={() => publishMovement(item)} />
                        </View>
                    )}
                />
            )}

            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => {
                    setModalVisible(!modalVisible);
                }}
            >
                <View style={styles.centeredView}>
                    <View style={[styles.modalView, { backgroundColor: modalIsSuccess ? '#d4edda' : '#f8d7da' }]}>
                        <Text style={[styles.modalText, { color: modalIsSuccess ? '#155724' : '#721c24' }]}>
                            {modalMessage}
                        </Text>
                        <Button
                            title="Cerrar"
                            onPress={() => setModalVisible(!modalVisible)}
                            color={modalIsSuccess ? '#28a745' : '#dc3545'}
                        />
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#fff',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    error: {
        color: 'red',
        marginBottom: 10,
    },
    movementItem: {
        padding: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
        marginBottom: 10,
    },
    centeredView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 22,
    },
    modalView: {
        margin: 20,
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 35,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    modalText: {
        marginBottom: 15,
        textAlign: 'center',
        fontSize: 16,
    },
});