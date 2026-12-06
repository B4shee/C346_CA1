const datasource = [
    { key: '1', code: 'C110', grade: 'A', semester: 'Year 1 Sem 1' },
    { key: '2', code: 'C337', grade: 'D', semester: 'Year 1 Sem 1' },
    { key: '3', code: 'C346', grade: 'C', semester: 'Year 1 Sem 2' },
    { key: '4', code: 'G107', grade: 'B', semester: 'Year 1 Sem 2' },
];

const SEMESTERS = ['Year 1 Sem 1', 'Year 1 Sem 2'];

const gradePoints = {
    A: 4.0,
    B: 3.0,
    C: 2.0,
    D: 1.0,
    F: 0.0,
};

export { datasource, SEMESTERS, gradePoints };