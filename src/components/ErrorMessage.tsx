import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

interface ErrorMessageProps {
  message: string;
  onRetry: () => void;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, onRetry }) => {
  return (
    <View style={styles.container}>
      <View style={styles.bubble}>
        <View style={styles.errorHeader}>
          <MaterialIcons name="error-outline" size={20} color="#ff3b30" />
          <Text style={styles.errorTitle}>Error</Text>
        </View>
        <Text style={styles.errorText}>{message}</Text>
        <TouchableOpacity 
          style={styles.retryButton} 
          onPress={onRetry}
          accessibilityLabel="Retry button"
          accessibilityHint="Retries the failed message"
        >
          <MaterialIcons name="refresh" size={16} color="white" />
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-start',
    marginVertical: 4,
    marginHorizontal: 8,
  },
  bubble: {
    backgroundColor: '#ffeeee',
    borderRadius: 18,
    maxWidth: '80%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#ffcccc',
  },
  errorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ff3b30',
    marginLeft: 4,
  },
  errorText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ff3b30',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  retryText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
});

export default ErrorMessage;