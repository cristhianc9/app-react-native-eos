import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { Alert, Button, StyleSheet, Text, TextInput, View } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { BACKEND_BASE_URL } from '../../constants/Api';

interface MovementDetail {
    id: string;
    name: string;
    type: string;
    accuracy: number | null;
    power: number | null;
    pp: number | null;
}

export default function ScheduledTaskScreen() {
    const [selectedDate, setSelectedDate] = useState('');
    const [intervalMinutes, setIntervalMinutes] = useState(5);
    const [isTaskRunning, setIsTaskRunning] = useState(false);
    const [lastExecutionTime, setLastExecutionTime] = useState<string | null>(null);

    const handleDateSelect = (day: { dateString: string }) => {
        setSelectedDate(day.dateString);
    };

    const fetchMovementsAndStore = async () => {
        try {
            const response = await fetch(`${BACKEND_BASE_URL}api/v2/move`);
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
            await AsyncStorage.setItem('movements', JSON.stringify(detailedMovements));
            setLastExecutionTime(new Date().toLocaleString());
            console.log('Movimientos guardados localmente:', detailedMovements);
        } catch (error: any) {
            console.error('Error al obtener y guardar movimientos:', error);
            Alert.alert('Error', `Error al guardar movimientos: ${error.message}`);
        }
    };

    useEffect(() => {
        let intervalId: number | undefined;
        if (isTaskRunning) {
            // Ejecutar inmediatamente al iniciar la tarea
            fetchMovementsAndStore();
            intervalId = setInterval(async () => {
                await fetchMovementsAndStore();
            }, intervalMinutes * 60 * 1000);
        }
        return () => {
            if (intervalId) {
                clearInterval(intervalId);
            }
        };
    }, [isTaskRunning, intervalMinutes]);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Tarea Programada</Text>

            <Calendar onDayPress={handleDateSelect} />
            <Text style={styles.label}>Fecha seleccionada: {selectedDate}</Text>

            <Text style={styles.label}>Intervalo de ejecución (minutos):</Text>
            <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={String(intervalMinutes)}
                onChangeText={(text) => setIntervalMinutes(Number(text))}
            />

            <Button
                title={isTaskRunning ? "Detener Tarea Programada" : "Iniciar Tarea Programada"}
                onPress={() => setIsTaskRunning(!isTaskRunning)}
            />

            {lastExecutionTime && (
                <Text style={styles.label}>Última ejecución: {lastExecutionTime}</Text>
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
    label: {
        fontSize: 16,
        marginTop: 10,
        marginBottom: 5,
    },
    input: {
        height: 40,
        borderColor: 'gray',
        borderWidth: 1,
        marginBottom: 10,
        paddingHorizontal: 10,
    },
});