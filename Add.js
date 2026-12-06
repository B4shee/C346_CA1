import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { SEMESTERS } from './Data';

const Add = ({ navigation, route }) => {
    const [code, setCode] = useState('');
    const [grade, setGrade] = useState('A');
    const [semester, setSemester] = useState(SEMESTERS[0]);
    const [submitting, setSubmitting] = useState(false);

    const { setMyData } = route.params || {};

    const handleAdd = () => {
        if (submitting) return;

        const trimmedCode = code.trim().toUpperCase();
        if (!trimmedCode) {
            Alert.alert('Validation Error', 'Please enter a module code.');
            return;
        }

        setSubmitting(true);

        const newItem = {
            key: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            code: trimmedCode,
            grade,
            semester,
        };

        if (typeof setMyData === 'function') {
            setMyData((prevData) => [
                ...(Array.isArray(prevData) ? prevData : []),
                newItem,
            ]);
        }

        navigation.goBack();
    };

    return (
        <View style={styles.container}>
            <Text style={styles.label}>Module Code:</Text>
            <TextInput
                style={styles.input}
                placeholder="e.g., C237"
                value={code}
                onChangeText={setCode}
                autoCapitalize="characters"
            />

            <Text style={styles.label}>Semester:</Text>
            <View style={styles.pickerContainer}>
                <Picker
                    selectedValue={semester}
                    onValueChange={(itemValue) => setSemester(itemValue)}
                >
                    {SEMESTERS.map((sem) => (
                        <Picker.Item key={sem} label={sem} value={sem} />
                    ))}
                </Picker>
            </View>

            <Text style={styles.label}>Grade:</Text>
            <View style={styles.pickerContainer}>
                <Picker
                    selectedValue={grade}
                    onValueChange={(itemValue) => setGrade(itemValue)}
                >
                    <Picker.Item label="A (4.0)" value="A" />
                    <Picker.Item label="B (3.0)" value="B" />
                    <Picker.Item label="C (2.0)" value="C" />
                    <Picker.Item label="D (1.0)" value="D" />
                    <Picker.Item label="F (0.0)" value="F" />
                </Picker>
            </View>

            <TouchableOpacity
                style={[styles.submitButton, submitting && styles.disabledButton]}
                onPress={handleAdd}
                disabled={submitting}
            >
                <Text style={styles.buttonText}>SUBMIT</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        padding: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 6,
        color: '#222222',
    },
    input: {
        borderWidth: 1,
        borderColor: '#333333',
        paddingHorizontal: 12,
        paddingVertical: 8,
        fontSize: 16,
        marginBottom: 18,
        borderRadius: 2,
    },
    pickerContainer: {
        borderWidth: 1,
        borderColor: '#333333',
        marginBottom: 18,
        borderRadius: 2,
    },
    submitButton: {
        backgroundColor: '#2196F3',
        paddingVertical: 12,
        borderRadius: 2,
        alignItems: 'center',
        elevation: 2,
    },
    buttonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 14,
    },
});

export default Add;