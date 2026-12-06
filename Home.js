import React, { useState, useMemo } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    SectionList,
    TouchableOpacity,
    Alert,
    StatusBar,
} from 'react-native';
import { datasource, SEMESTERS, gradePoints } from './Data';

const FILTER_GRADES = ['All', 'A', 'B', 'C', 'D', 'F'];

const formatGPA = (gpa) =>
    Number.isInteger(gpa) ? gpa.toFixed(1) : parseFloat(gpa.toFixed(2)).toString();

const Home = ({ navigation }) => {
    const [myData, setMyData] = useState(datasource);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedGrade, setSelectedGrade] = useState('All');

    const safeData = Array.isArray(myData) ? myData : [];

    const hasActiveFilter =
        searchQuery.trim().length > 0 || selectedGrade !== 'All';

    const clearFilters = () => {
        setSearchQuery('');
        setSelectedGrade('All');
    };

    // Group filtered modules by semester and compute each section's subtotal GPA
    const sections = useMemo(() => {
        const normalizedQuery = searchQuery.trim().toLowerCase();

        return SEMESTERS.map((semester) => {
            const entries = safeData
                .map((item, originalIndex) => ({ item, originalIndex }))
                .filter(({ item }) => {
                    const matchesSemester = (item.semester || SEMESTERS[0]) === semester;
                    const matchesGrade =
                        selectedGrade === 'All' || item.grade === selectedGrade;
                    const matchesCode =
                        !normalizedQuery ||
                        item.code.toLowerCase().includes(normalizedQuery);
                    return matchesSemester && matchesGrade && matchesCode;
                });

            let subtotalText = 'N/A';
            if (entries.length > 0) {
                const totalPoints = entries.reduce(
                    (sum, { item }) => sum + (gradePoints[item.grade] ?? 0),
                    0
                );
                subtotalText = formatGPA(totalPoints / entries.length);
            }

            return {
                title: semester,
                subtotalGPA: subtotalText,
                data: entries,
            };
        }).filter((section) => section.data.length > 0 || !hasActiveFilter);
    }, [safeData, searchQuery, selectedGrade, hasActiveFilter]);

    const calculateGPA = () => {
        if (safeData.length === 0) {
            Alert.alert('', 'No modules available to calculate GPA.');
            return;
        }

        let totalPoints = 0;
        safeData.forEach((item) => {
            totalPoints += gradePoints[item.grade] ?? 0;
        });

        const gpa = totalPoints / safeData.length;
        Alert.alert('', `Overall GPA: ${formatGPA(gpa)}`, [{ text: 'OK' }]);
    };

    const renderSectionHeader = ({ section }) => (
        <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionSubtotal}>Subtotal GPA: {section.subtotalGPA}</Text>
        </View>
    );

    const renderItem = ({ item: entry }) => {
        const { item, originalIndex } = entry;

        return (
            <TouchableOpacity
                style={styles.itemContainer}
                onPress={() => {
                    navigation.navigate('Edit', {
                        itemKey: item.key,
                        code: item.code,
                        grade: item.grade,
                        semester: item.semester || SEMESTERS[0],
                        setMyData,
                    });
                }}
            >
                <Text style={styles.itemText}>
                    Module:{item.code} - Grade:{item.grade}
                </Text>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#000000" />

            {/* Compact Search & Grade Filter Bar */}
            <View style={styles.filterSection}>
                <View style={styles.searchRow}>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Filter by code (e.g., C346)..."
                        placeholderTextColor="#777777"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        autoCapitalize="characters"
                        autoCorrect={false}
                    />
                    {hasActiveFilter && (
                        <TouchableOpacity style={styles.clearBtn} onPress={clearFilters}>
                            <Text style={styles.clearBtnText}>Clear</Text>
                        </TouchableOpacity>
                    )}
                </View>

                <View style={styles.pillsRow}>
                    {FILTER_GRADES.map((gradeOption) => {
                        const isActive = selectedGrade === gradeOption;
                        return (
                            <TouchableOpacity
                                key={gradeOption}
                                style={[styles.pill, isActive && styles.pillActive]}
                                onPress={() => setSelectedGrade(gradeOption)}
                            >
                                <Text
                                    style={[styles.pillText, isActive && styles.pillTextActive]}
                                >
                                    {gradeOption}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </View>

            <View style={styles.listWrapper}>
                <SectionList
                    sections={sections}
                    keyExtractor={(entry) => entry.item.key}
                    renderItem={renderItem}
                    renderSectionHeader={renderSectionHeader}
                    stickySectionHeadersEnabled={false}
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>
                                {hasActiveFilter
                                    ? 'No modules match your current filter.'
                                    : 'No modules added yet.'}
                            </Text>
                            {hasActiveFilter && (
                                <TouchableOpacity
                                    style={styles.emptyResetBtn}
                                    onPress={clearFilters}
                                >
                                    <Text style={styles.emptyResetText}>Reset Filters</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    }
                />
            </View>

            <TouchableOpacity
                style={styles.button}
                onPress={() => {
                    navigation.navigate('Add', {
                        myData: safeData,
                        setMyData: setMyData,
                    });
                }}
            >
                <Text style={styles.buttonText}>ADD NEW MODULE</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.button} onPress={calculateGPA}>
                <Text style={styles.buttonText}>CALCULATE GPA</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        padding: 15,
    },
    filterSection: {
        marginBottom: 10,
        gap: 8,
    },
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    searchInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#555555',
        borderRadius: 2,
        paddingHorizontal: 10,
        paddingVertical: 6,
        fontSize: 14,
        color: '#000000',
        backgroundColor: '#FAFAFA',
    },
    clearBtn: {
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 2,
        borderWidth: 1,
        borderColor: '#2196F3',
        backgroundColor: '#E3F2FD',
    },
    clearBtnText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#1565C0',
    },
    pillsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },
    pill: {
        paddingHorizontal: 11,
        paddingVertical: 5,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#BBBBBB',
        backgroundColor: '#FFFFFF',
    },
    pillActive: {
        backgroundColor: '#2196F3',
        borderColor: '#2196F3',
    },
    pillText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#333333',
    },
    pillTextActive: {
        color: '#FFFFFF',
    },
    listWrapper: {
        marginBottom: 12,
        maxHeight: '55%',
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#E3F2FD',
        borderWidth: 1,
        borderColor: '#90CAF9',
        paddingVertical: 6,
        paddingHorizontal: 10,
        marginTop: 6,
    },
    sectionTitle: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#0D47A1',
    },
    sectionSubtotal: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#1565C0',
    },
    itemContainer: {
        borderWidth: 1,
        borderTopWidth: 0,
        borderColor: '#333333',
        paddingVertical: 6,
        paddingHorizontal: 10,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    itemText: {
        fontSize: 15,
        color: '#000000',
    },
    emptyState: {
        borderWidth: 1,
        borderColor: '#DDDDDD',
        padding: 16,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FAFAFA',
    },
    emptyText: {
        fontSize: 13,
        color: '#555555',
        marginBottom: 8,
    },
    emptyResetBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: '#2196F3',
        borderRadius: 2,
    },
    emptyResetText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: 'bold',
    },
    button: {
        backgroundColor: '#2196F3',
        paddingVertical: 12,
        borderRadius: 2,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
        elevation: 2,
    },
    buttonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 14,
        letterSpacing: 0.5,
    },
});

export default Home;