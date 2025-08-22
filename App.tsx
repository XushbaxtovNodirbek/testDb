import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import React from 'react';
import styles from './styles';
import useController from './useController';

type Task = {
  id: number;
  title: string;
  completed: boolean;
};

const App = () => {
  const {
    isConnected,
    showBanner,
    tasks,
    input,
    focused,
    createTask,
    toggleTask,
    setFocused,
    setInput,
  } = useController();

  return (
    <KeyboardAvoidingView
      style={{flex: 1}}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      {showBanner && (
        <View style={[styles.banner, !isConnected && styles.bannerOffline]}>
          <Text style={styles.bannerText}>
            {isConnected ? 'Aloqa tiklandi' : 'Internet yo‘q'}
          </Text>
        </View>
      )}
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f7f8fa" />
        <FlatList
          data={tasks}
          keyExtractor={(item: Task) => item.id.toString()}
          renderItem={({item}: {item: Task}) => (
            <TouchableOpacity
              style={[styles.taskItem, item.completed && styles.completed]}
              onPress={() => toggleTask(item)}>
              <Text
                style={[
                  styles.taskText,
                  item.completed && styles.completedText,
                ]}>
                {item.title}
              </Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Tasklar yo'q</Text>
          }
        />
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Yangi task yozing..."
            placeholderTextColor="#aaa"
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          />
          {focused && (
            <TouchableOpacity style={styles.saveBtn} onPress={createTask}>
              <Text style={styles.saveText}>Saqlash</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

export default App;
