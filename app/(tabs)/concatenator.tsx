import { useNavigation } from 'expo-router';
import { useFormik } from 'formik';
import React, { useState } from 'react';
import { Alert, Button, StyleSheet, Text, TextInput, View } from 'react-native';
import { useDispatch } from 'react-redux';
import * as yup from 'yup';
import { BACKEND_BASE_URL } from '../../constants/Api';

const stringSchema = yup.object().shape({
    input1: yup.string().trim().required('Campo requerido y no puede ser solo espacios en blanco'),
    input2: yup.string().trim().required('Campo requerido y no puede ser solo espacios en blanco'),
    input3: yup.string().trim().required('Campo requerido y no puede ser solo espacios en blanco'),
    input4: yup.string().trim().required('Campo requerido y no puede ser solo espacios en blanco'),
    input5: yup.string().trim().required('Campo requerido y no puede ser solo espacios en blanco'),
});

export default function ConcatenatorScreen() {
    const navigation = useNavigation();
    const [result, setResult] = useState('');
    const dispatch = useDispatch();
    // const reduxResult = useSelector((state: any) => state.string.result);

    const { handleChange, handleSubmit, values, errors, touched, handleBlur } = useFormik({
        validationSchema: stringSchema,
        initialValues: {
            input1: '',
            input2: '',
            input3: '',
            input4: '',
            input5: '',
        },
        onSubmit: async (values) => {
            const { input1, input2, input3, input4, input5 } = values;
            const pathParams = [input1, input2, input3, input4, input5].map(val => val || '').join('/');
            const apiUrl = `${BACKEND_BASE_URL}api/v1/test/${pathParams}`;

            try {
                const response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: {
                        'accept': '*/*',
                    },
                    // No body needed for pathparams
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.text();
                setResult(data || 'No result'); // La API devuelve texto plano directamente
            } catch (error: any) {
                Alert.alert('Error', `An error occurred: ${error.message}`);
                setResult('');
            }
        },
    });

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Concatenador de Strings</Text>
            <TextInput
                style={styles.input}
                placeholder="Input 1"
                onChangeText={handleChange('input1')}
                onBlur={handleBlur('input1')}
                value={values.input1}
            />
            {touched.input1 && errors.input1 && <Text style={styles.error}>{errors.input1}</Text>}
            <TextInput
                style={styles.input}
                placeholder="Input 2"
                onChangeText={handleChange('input2')}
                onBlur={handleBlur('input2')}
                value={values.input2}
            />
            {touched.input2 && errors.input2 && <Text style={styles.error}>{errors.input2}</Text>}
            <TextInput
                style={styles.input}
                placeholder="Input 3"
                onChangeText={handleChange('input3')}
                onBlur={handleBlur('input3')}
                value={values.input3}
            />
            {touched.input3 && errors.input3 && <Text style={styles.error}>{errors.input3}</Text>}
            <TextInput
                style={styles.input}
                placeholder="Input 4"
                onChangeText={handleChange('input4')}
                onBlur={handleBlur('input4')}
                value={values.input4}
            />
            {touched.input4 && errors.input4 && <Text style={styles.error}>{errors.input4}</Text>}
            <TextInput
                style={styles.input}
                placeholder="Input 5"
                onChangeText={handleChange('input5')}
                onBlur={handleBlur('input5')}
                value={values.input5}
            />
            {touched.input5 && errors.input5 && <Text style={styles.error}>{errors.input5}</Text>}
            <Button title="Concatenar" onPress={() => handleSubmit()} />
            {result ? <Text style={styles.result}>Resultado: {result}</Text> : null}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    input: {
        width: '100%',
        height: 40,
        borderColor: 'gray',
        borderWidth: 1,
        marginBottom: 10,
        paddingHorizontal: 10,
    },
    error: {
        color: 'red',
        marginBottom: 10,
    },
    result: {
        marginTop: 20,
        fontSize: 18,
    },
});