import { useNavigation } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Button, FlatList, StyleSheet, Text, View } from 'react-native';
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

export default function MovementsScreen() {
    const navigation = useNavigation();
    const [movements, setMovements] = useState<Movement[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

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

    useEffect(() => {
        fetchMovements();
    }, []);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Movimientos</Text>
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
                        </View>
                    )}
                />
            )}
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
    },
});