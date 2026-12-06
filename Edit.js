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

const Edit = ({ navigation, route }) => {
    const {
        itemKey,
        index,
        code: initialCode,
        grade: initialGrade,
        semester: initialSemester,
        setMyData,
    } = route.params || {};

    const [code, setCode] = useState(initialCode || '');
    const [grade, setGrade] = useState(initialGrade || 'A');
    const [semester, setSemester] = useState(initialSemester || SEMESTERS[0]);
    const [saving, setSaving] = useState(false);

    const handleSave = () => {
        if (saving) return;

        const trimmedCode = code.trim().toUpperCase();
        if (!trimmedCode) {
            Alert.alert('Validation Error', 'Module code cannot be empty.');
            return;
        }

        setSaving(true);

        if (typeof setMyData === 'function') {
            setMyData((prevData) => {
                const list = Array.isArray(prevData) ? [...prevData] : [];
                const targetIdx = itemKey
                    ? list.findIndex((entry) => entry.key === itemKey)
                    : index;

                if (targetIdx !== -1 && list[targetIdx]) {
                    list[targetIdx] = {
                        ...list[targetIdx],
                        code: trimmedCode,
                        grade,
                        semester,
                    };
                }
                return list;
            });
        }

        navigation.goBack();
    };

    const handleDelete = () => {
        if (saving) return;
        const displayCode = (code || initialCode || 'this module').trim().toUpperCase();

        Alert.alert(
            'Confirm Delete',
            `Are you sure you want to delete ${displayCode}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Yes',
                    style: 'destructive',
                    onPress: () => {
                        setSaving(true);
                        if (typeof setMyData === 'function') {
                            setMyData((prevData) => {
                                const list = Array.isArray(prevData) ? [...prevData] : [];
                                if (itemKey) {
                                    return list.filter((entry) => entry.key !== itemKey);
                                }
                                if (typeof index === 'number' && index >= 0 && index < list.length) {
                                    list.splice(index, 1);
                                }
                                return list;
                            });
                        }
                        navigation.goBack();
                    },
                },
            ]
        );
    };

    return (
        <View style={styles.container}>
            <Text style={styles.label}>Module Code:</Text>
            <TextInput
                style={styles.input}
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

            <View style={styles.buttonRow}>
                <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                    <Text style={styles.buttonText}>SAVE</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                    <Text style={styles.buttonText}>DELETE</Text>
                </TouchableOpacity>
            </View>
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
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
    },
    saveButton: {
        flex: 1,
        backgroundColor: '#2196F3',
        paddingVertical: 12,
        borderRadius: 2,
        alignItems: 'center',
        elevation: 2,
    },
    deleteButton: {
        flex: 1,
        backgroundColor: '#E53935',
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

export default Edit;