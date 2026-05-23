import { useLocalSearchParams } from 'expo-router';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { useTaskStore } from '../../src/store/useTaskStore';
import { globalStyles } from '../../src/styles/global';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams();
  const task = useTaskStore((state) => 
    state.tasks.find((t) => t._id === id)
  );

  if (!task) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Tarefa não encontrada.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.label}>Tarefa:</Text>
        <Text style={styles.value}>{task.text}</Text>

        <Text style={styles.label}>Status:</Text>
        <Text style={[styles.value, { color: task.completed ? '#43a047' : '#e53935' }]}>
          {task.completed ? 'Concluída' : 'Pendente'}
        </Text>

        {task.dueDate && (
          <>
            <Text style={styles.label}>Data Limite:</Text>
            <Text style={styles.value}>{new Date(task.dueDate).toLocaleDateString()}</Text>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: globalStyles.backgroundColor,
  },
  container: {
    flex: 1,
    padding: 24,
  },
  label: {
    fontSize: 14,
    color: '#666',
    fontWeight: 'bold',
    marginTop: 16,
  },
  value: {
    fontSize: 20,
    color: '#000',
    marginTop: 4,
  },
  errorText: {
    fontSize: 18,
    color: '#ff4d4d',
    textAlign: 'center',
    marginTop: 40,
  },
});
